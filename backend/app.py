"""Local REST and SSE application."""

import csv
import json
from collections import deque
from io import StringIO
from os import environ
from pathlib import Path
from threading import BoundedSemaphore, Lock
from time import monotonic, sleep

from alembic import command
from alembic.config import Config
from flask import Flask, Response, abort, jsonify, request, send_from_directory
from sqlalchemy import select, text
from sqlalchemy.exc import SQLAlchemyError
from werkzeug.exceptions import HTTPException

from backend import storage
from backend.config import ROOT, database_path, usb_id
from backend.discovery import discover
from backend.service import Service


def create_app(path: Path | None = None, mode: str | None = None, worker: bool = True) -> Flask:
    path = path if path is not None else database_path()
    mode = mode or environ.get("BENI_MODE", "simulation")
    if mode not in {"real", "simulation"}:
        raise ValueError("BENI_MODE invalide.")
    vid, pid = usb_id("BENI_USB_VID"), usb_id("BENI_USB_PID")
    serial_number = environ.get("BENI_USB_SERIAL")
    if (vid is None) != (pid is None):
        raise ValueError("BENI_USB_VID et BENI_USB_PID doivent être définis ensemble.")

    app = Flask(__name__, static_folder=None)
    app.config.update(TRUSTED_HOSTS=["127.0.0.1", "localhost"], MAX_CONTENT_LENGTH=4096)
    dist = ROOT / "frontend" / "dist"
    engine = storage.connect(path)
    migration = Config(str(ROOT / "alembic.ini"))
    with engine.begin() as connection:
        migration.attributes["connection"] = connection
        command.upgrade(migration, "head")
    service = Service(engine, mode)
    if worker:
        service.start_worker()
    app.extensions["beni_service"] = service
    recent: deque[float] = deque()
    rate_lock = Lock()
    stream_slots = BoundedSemaphore(8)

    @app.before_request
    def protect():
        if request.remote_addr not in {"127.0.0.1", "::1"}:
            abort(403)
        if not request.path.startswith("/api/"):
            return
        origin = request.headers.get("Origin")
        allowed = {"http://127.0.0.1:5173", "http://localhost:5173", request.host_url.rstrip("/")}
        if (origin and origin not in allowed) or request.headers.get("Sec-Fetch-Site") == (
            "cross-site"
        ):
            abort(403)
        if request.method == "POST":
            if not request.is_json:
                abort(415)
            with rate_lock:
                now = monotonic()
                while recent and recent[0] < now - 10:
                    recent.popleft()
                if len(recent) >= 30:
                    abort(429)
                recent.append(now)

    @app.after_request
    def headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
        )
        if request.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.errorhandler(HTTPException)
    def http_error(error):
        message = "Protocole matériel non vérifié." if error.code == 503 else error.name
        return jsonify(error=message), error.code

    @app.errorhandler(ValueError)
    def invalid(error):
        return jsonify(error=str(error)), 400

    @app.errorhandler(SQLAlchemyError)
    def database_error(error):
        app.logger.error("database_operation_failed error=%s", type(error).__name__)
        return jsonify(error="Stockage indisponible."), 503

    def body() -> dict:
        value = request.get_json()
        if not isinstance(value, dict):
            abort(400)
        return value

    def simulation_only() -> None:
        if mode != "simulation":
            abort(503, description="Protocole matériel non vérifié.")

    @app.get("/")
    def index():
        return send_from_directory(dist, "index.html")

    @app.get("/assets/<path:filename>")
    def assets(filename):
        return send_from_directory(dist / "assets", filename)

    @app.get("/api/health")
    def health():
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return jsonify(status="ok", mode=mode)

    @app.get("/api/metrics")
    def metrics():
        state = service.snapshot()
        values = [f"beni_device_available {int(state['available'])}"]
        if mode == "simulation":
            values.extend(
                [
                    f"beni_simulation_temperature_celsius {state['temperature']}",
                    f"beni_simulation_running {int(state['running'])}",
                ]
            )
        return Response("\n".join(values) + "\n", mimetype="text/plain")

    @app.get("/api/state")
    def state():
        return jsonify(service.snapshot())

    @app.get("/api/devices")
    def devices():
        return jsonify(discover(vid, pid, serial_number))

    @app.get("/api/stream")
    def stream():
        if not stream_slots.acquire(blocking=False):
            abort(429)

        def events():
            while True:
                yield f"data: {json.dumps(service.snapshot(), allow_nan=False)}\n\n"
                sleep(1)

        response = Response(
            events(), mimetype="text/event-stream", headers={"X-Accel-Buffering": "no"}
        )
        response.call_on_close(stream_slots.release)
        return response

    @app.post("/api/commands/<action>")
    def controls(action):
        simulation_only()
        return jsonify(service.command(action, body()))

    @app.get("/api/experiments")
    def experiments():
        with engine.connect() as db:
            rows = db.execute(
                select(storage.experiments)
                .order_by(
                    storage.experiments.c.id.desc(),
                )
                .limit(100)
            ).mappings()
            return jsonify([dict(row) for row in rows])

    @app.post("/api/experiments")
    def start_experiment():
        simulation_only()
        values = body()
        name = values.get("name")
        if set(values) != {"name"} or not isinstance(name, str) or not 1 <= len(name.strip()) <= 80:
            raise ValueError("Nom d’expérimentation invalide.")
        return jsonify(id=service.experiment(name.strip())), 201

    @app.post("/api/experiments/finish")
    def finish_experiment():
        simulation_only()
        if body():
            raise ValueError("Un objet vide est attendu.")
        return jsonify(id=service.experiment(None))

    def measurements(experiment_id: int, limit: int):
        with engine.connect() as db:
            if (
                db.scalar(
                    select(storage.experiments.c.id).where(
                        storage.experiments.c.id == experiment_id
                    )
                )
                is None
            ):
                abort(404)
            return [
                dict(row)
                for row in db.execute(
                    select(storage.measurements)
                    .where(
                        storage.measurements.c.experiment_id == experiment_id,
                    )
                    .order_by(storage.measurements.c.id.desc())
                    .limit(limit)
                ).mappings()
            ][::-1]

    @app.get("/api/experiments/<int:experiment_id>/measurements")
    def history(experiment_id):
        return jsonify(measurements(experiment_id, 1000))

    @app.get("/api/experiments/<int:experiment_id>/export")
    def export(experiment_id):
        output = StringIO()
        fields = ["id", "experiment_id", "recorded_at", "temperature", "setpoint", "output"]
        writer = csv.DictWriter(output, fieldnames=fields)
        writer.writeheader()
        writer.writerows(measurements(experiment_id, 100_000))
        return Response(
            output.getvalue(),
            mimetype="text/csv",
            headers={
                "Content-Disposition": f'attachment; filename="experiment-{experiment_id}.csv"',
            },
        )

    @app.get("/api/alerts")
    def alerts():
        with engine.connect() as db:
            rows = db.execute(
                select(storage.alerts)
                .order_by(
                    storage.alerts.c.id.desc(),
                )
                .limit(100)
            ).mappings()
            return jsonify([dict(row) for row in rows])

    return app
