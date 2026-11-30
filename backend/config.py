"""Configuration shared by the application and migration commands."""

from os import environ
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]


def database_path() -> Path:
    load_dotenv(ROOT / ".env")
    return ROOT / environ.get("BENI_DATABASE", "instance/beni.sqlite3")


def usb_id(name: str) -> int | None:
    value = environ.get(name, "")
    if not value:
        return None
    if len(value) != 4 or any(character not in "0123456789abcdefABCDEF" for character in value):
        raise ValueError(f"{name} doit contenir quatre chiffres hexadécimaux.")
    return int(value, 16)
