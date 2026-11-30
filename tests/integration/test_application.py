import json
from types import SimpleNamespace

import pytest
from sqlalchemy import text

from backend.app import create_app


@pytest.fixture
def app(tmp_path):
    application = create_app(tmp_path / "test.sqlite3", mode="simulation", worker=False)
    yield application
    application.extensions["beni_service"].engine.dispose()


def test_experiment_persists_commands_samples_and_csv(app):
    client = app.test_client()
    assert client.get("/api/health").json == {"status": "ok", "mode": "simulation"}
    response = client.post("/api/experiments", json={"name": "Réponse à un échelon"})
    assert response.status_code == 201
    experiment_id = response.json["id"]
    assert (
        client.post("/api/commands/configure", json={"setpoint": 45, "kp": 10}).status_code == 200
    )
    assert client.post("/api/commands/start", json={}).json["running"]
    service = app.extensions["beni_service"]
    service.tick()
    assert client.post("/api/commands/stop", json={}).json["output"] == 0
    assert client.post("/api/experiments/finish", json={}).status_code == 200
    samples = client.get(f"/api/experiments/{experiment_id}/measurements").json
    assert len(samples) == 1 and samples[0]["temperature"] > 23
    assert b"recorded_at" in client.get(f"/api/experiments/{experiment_id}/export").data
    with service.engine.connect() as connection:
        assert connection.scalar(text("PRAGMA foreign_keys")) == 1
        assert connection.scalar(text("PRAGMA journal_mode")) == "wal"
        assert connection.scalar(text("SELECT count(*) FROM commands")) == 3
        assert connection.scalar(text("SELECT count(*) FROM pid_settings")) == 1


def test_stream_returns_sse(app):
    with app.test_client().get("/api/stream", buffered=False) as response:
        assert response.mimetype == "text/event-stream"
        event = next(response.response).decode()
        assert json.loads(event.removeprefix("data: "))["temperature"] == 23


def test_real_mode_never_opens_serial_ports(tmp_path, monkeypatch):
    monkeypatch.setenv("BENI_USB_VID", "1234")
    monkeypatch.setenv("BENI_USB_PID", "5678")
    monkeypatch.setattr(
        "backend.discovery.list_ports.comports",
        lambda: [
            SimpleNamespace(
                device="COM8",
                vid=0x1234,
                pid=0x5678,
                description="USB serial",
                serial_number="unit-test",
            ),
            SimpleNamespace(
                device="/dev/ttyACM5",
                vid=0x1234,
                pid=0x5678,
                description="USB serial",
                serial_number="second-unit",
            ),
        ],
    )
    application = create_app(tmp_path / "real.sqlite3", mode="real", worker=False)
    client = application.test_client()
    ports = client.get("/api/devices").json
    assert ports["ambiguous"]
    assert ports["candidate"] is None
    assert not ports["protocol_verified"]
    assert client.post("/api/commands/start", json={}).status_code == 503
    application.extensions["beni_service"].engine.dispose()


def test_rejects_untrusted_requests_and_invalid_commands(app):
    client = app.test_client()
    assert client.get("/api/health", headers={"Host": "untrusted.invalid"}).status_code == 400
    assert (
        client.post(
            "/api/commands/start",
            json={},
            headers={
                "Origin": "https://untrusted.invalid",
            },
        ).status_code
        == 403
    )
    assert client.post("/api/commands/start", data="{}").status_code == 415
    assert client.post("/api/commands/configure", json={"kp": True}).status_code == 400
    assert client.post("/api/commands/configure", json={"raw": "example"}).status_code == 400
    assert client.post("/api/commands/configure", json={"kp": 51}).status_code == 400
    assert client.post("/api/commands/configure", json={"kp": "x" * 5000}).status_code == 413
