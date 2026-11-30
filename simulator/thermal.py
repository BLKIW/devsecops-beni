"""Deterministic thermal model. All limits are specific to simulation."""

from dataclasses import asdict, dataclass
from math import isfinite

LIMITS = {"setpoint": (20, 70), "power": (0, 100), "kp": (0, 50), "ki": (0, 10), "kd": (0, 20)}


def validate(action: str, payload: dict) -> dict:
    if action in {"start", "stop"} and payload == {}:
        return {}
    if action != "configure" or not payload or set(payload) - {*LIMITS, "mode"}:
        raise ValueError("Commande ou paramètres invalides.")
    for key, value in payload.items():
        if key == "mode":
            if value not in ("manual", "automatic"):
                raise ValueError("Mode invalide.")
        else:
            low, high = LIMITS[key]
            if type(value) not in (float, int) or not low <= value <= high or not isfinite(value):
                raise ValueError(f"Valeur hors limites pour {key}.")
    return payload


@dataclass
class ThermalModel:
    ambient: float = 23.0
    temperature: float = 23.0
    setpoint: float = 40.0
    power: float = 20.0
    output: float = 0.0
    kp: float = 6.0
    ki: float = 0.5
    kd: float = 0.2
    mode: str = "automatic"
    running: bool = False
    integral: float = 0.0
    previous_error: float | None = None
    fault: str | None = None

    def apply(self, action: str, payload: dict) -> None:
        values = validate(action, payload)
        if action == "start":
            if self.fault or self.temperature >= 75:
                raise ValueError("Démarrage indisponible en état de défaut.")
            self.running = True
        elif action == "stop":
            self.running = False
            self.output = 0.0
        else:
            for name, value in values.items():
                setattr(self, name, value)
        self.integral = 0.0
        self.previous_error = None

    def step(self) -> None:
        self.output = 0.0
        if self.running:
            if self.mode == "manual":
                self.output = self.power
            else:
                error = self.setpoint - self.temperature
                derivative = 0.0 if self.previous_error is None else error - self.previous_error
                self.integral = min(100.0, max(-100.0, self.integral + error))
                self.output = min(
                    100.0,
                    max(0.0, self.kp * error + self.ki * self.integral + self.kd * derivative),
                )
                self.previous_error = error
        self.temperature += self.output * 0.009 - (self.temperature - self.ambient) * 0.012
        if self.temperature >= 75:
            self.fault = "overheat"
            self.apply("stop", {})

    def snapshot(self) -> dict:
        state = asdict(self)
        state["error"] = self.setpoint - self.temperature
        return state
