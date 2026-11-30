"""Serialize state changes and keep sampling independent of HTTP subscribers."""

import logging
from dataclasses import replace
from threading import Event, RLock, Thread
from time import time

from sqlalchemy import select
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.exc import SQLAlchemyError

from backend import storage
from simulator.thermal import LIMITS, ThermalModel


SIMULATION_SETTINGS = "simulation_controls"


class Service:
    def __init__(self, engine, mode: str):
        self.engine = engine
        self.mode = mode
        self.model = ThermalModel()
        self.lock = RLock()
        self.stopping = Event()
        self.experiment_id: int | None = None
        self.worker: Thread | None = None
        self.logger = logging.getLogger(__name__)
        with engine.begin() as db:
            db.execute(insert(storage.devices).values(mode=mode).on_conflict_do_nothing())
            self.device_id = db.scalar(
                select(storage.devices.c.id).where(storage.devices.c.mode == mode)
            )
            if mode == "simulation":
                saved = db.scalar(
                    select(storage.settings.c.value).where(
                        storage.settings.c.key == SIMULATION_SETTINGS,
                        storage.settings.c.active.is_(True),
                    )
                )
                if saved is not None:
                    self.model.apply("configure", saved)
            db.execute(
                storage.experiments.update()
                .where(
                    storage.experiments.c.device_id == self.device_id,
                    storage.experiments.c.finished_at.is_(None),
                )
                .values(finished_at=time())
            )

    def start_worker(self) -> None:
        if self.mode == "simulation" and self.worker is None:
            self.worker = Thread(target=self.run, daemon=True, name="thermal-simulation")
            self.worker.start()

    def run(self) -> None:
        while not self.stopping.wait(1):
            try:
                self.tick()
            except SQLAlchemyError:
                self.logger.exception("simulation_storage_error")
                with self.lock:
                    self.model.apply("stop", {})
                    self.model.fault = "storage_error"

    def snapshot(self) -> dict:
        with self.lock:
            if self.mode == "real":
                return {"mode": "real", "available": False, "running": False}
            return {
                **self.model.snapshot(),
                "device_mode": self.mode,
                "available": True,
                "experiment_id": self.experiment_id,
            }

    def tick(self) -> None:
        with self.lock:
            previous_fault = self.model.fault
            self.model.step()
            if self.experiment_id is None and previous_fault == self.model.fault:
                return
            with self.engine.begin() as db:
                if self.experiment_id is not None:
                    db.execute(
                        storage.measurements.insert().values(
                            experiment_id=self.experiment_id,
                            recorded_at=time(),
                            temperature=self.model.temperature,
                            setpoint=self.model.setpoint,
                            output=self.model.output,
                        )
                    )
                if self.model.fault and previous_fault != self.model.fault:
                    self.logger.warning("simulation_fault code=%s", self.model.fault)
                    db.execute(
                        storage.event_logs.insert().values(
                            recorded_at=time(),
                            event=self.model.fault,
                        )
                    )
                    db.execute(
                        storage.alerts.insert().values(recorded_at=time(), code=self.model.fault)
                    )

    def command(self, action: str, payload: dict) -> dict:
        with self.lock:
            candidate = replace(self.model)
            candidate.apply(action, payload)
            if action == "stop":
                self.model = candidate
            with self.engine.begin() as db:
                db.execute(
                    storage.commands.insert().values(
                        recorded_at=time(),
                        action=action,
                        payload=payload,
                    )
                )
                if action == "configure":
                    # Persist only configuration. Actuation and PID runtime state are transient.
                    values = {name: getattr(candidate, name) for name in (*LIMITS, "mode")}
                    setting = insert(storage.settings).values(
                        key=SIMULATION_SETTINGS,
                        value=values,
                        active=True,
                    )
                    db.execute(
                        setting.on_conflict_do_update(
                            index_elements=[storage.settings.c.key],
                            set_={"value": setting.excluded.value, "active": True},
                        )
                    )
                if action == "configure" and {"kp", "ki", "kd"} & payload.keys():
                    db.execute(
                        storage.pid_settings.insert().values(
                            recorded_at=time(),
                            kp=candidate.kp,
                            ki=candidate.ki,
                            kd=candidate.kd,
                        )
                    )
            self.model = candidate
            self.logger.info("simulation_command action=%s running=%s", action, candidate.running)
            return self.snapshot()

    def experiment(self, name: str | None) -> int:
        with self.lock:
            if name is not None and self.experiment_id is not None:
                raise ValueError("Une expérimentation est déjà active.")
            with self.engine.begin() as db:
                if name is not None:
                    result = db.execute(
                        storage.experiments.insert().values(
                            device_id=self.device_id,
                            name=name,
                            started_at=time(),
                        )
                    )
                    experiment_id = int(result.inserted_primary_key[0])
                else:
                    if self.experiment_id is None:
                        raise ValueError("Aucune expérimentation active.")
                    experiment_id = self.experiment_id
                    db.execute(
                        storage.experiments.update()
                        .where(storage.experiments.c.id == experiment_id)
                        .values(finished_at=time())
                    )
            self.experiment_id = experiment_id if name is not None else None
            return experiment_id
