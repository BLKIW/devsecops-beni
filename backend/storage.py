"""SQLite schema and transaction helpers."""

from pathlib import Path

from sqlalchemy import (
    JSON,
    URL,
    Boolean,
    Column,
    Float,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    create_engine,
    event,
)

metadata = MetaData()


def table(name: str, *columns: Column) -> Table:
    return Table(name, metadata, Column("id", Integer, primary_key=True), *columns)


devices = table("devices", Column("mode", String, nullable=False, unique=True))
experiments = table(
    "experiments",
    Column("device_id", ForeignKey("devices.id"), nullable=False),
    Column("name", String(80), nullable=False),
    Column("started_at", Float, nullable=False),
    Column("finished_at", Float),
)
measurements = table(
    "measurements",
    Column("experiment_id", ForeignKey("experiments.id"), index=True),
    Column("recorded_at", Float, nullable=False, index=True),
    Column("temperature", Float, nullable=False),
    Column("setpoint", Float, nullable=False),
    Column("output", Float, nullable=False),
)
pid_settings = table(
    "pid_settings",
    Column("recorded_at", Float, nullable=False),
    Column("kp", Float, nullable=False),
    Column("ki", Float, nullable=False),
    Column("kd", Float, nullable=False),
)
commands = table(
    "commands",
    Column("recorded_at", Float, nullable=False, index=True),
    Column("action", String, nullable=False),
    Column("payload", JSON, nullable=False),
)
alerts = table(
    "alerts",
    Column("recorded_at", Float, nullable=False),
    Column("code", String, nullable=False),
)
event_logs = table(
    "event_logs",
    Column("recorded_at", Float, nullable=False),
    Column("event", String, nullable=False),
)
settings = table(
    "settings",
    Column("key", String, nullable=False, unique=True),
    Column("value", JSON, nullable=False),
    Column("active", Boolean, nullable=False),
)


def connect(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(URL.create("sqlite", database=str(path)))

    @event.listens_for(engine, "connect")
    def configure(connection, _):
        cursor = connection.cursor()
        try:
            cursor.execute("PRAGMA busy_timeout=5000")
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.execute("PRAGMA journal_mode=WAL")
        finally:
            cursor.close()

    return engine
