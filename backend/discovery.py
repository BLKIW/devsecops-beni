"""USB inventory without opening a serial port."""

from serial.tools import list_ports  # type: ignore[import-untyped]


def discover(vid: int | None, pid: int | None, serial_number: str | None) -> dict:
    ports = []
    for port in sorted(list_ports.comports(), key=lambda item: item.device):
        if port.vid is None or port.pid is None:
            continue
        ports.append(
            {
                "port": port.device,
                "description": port.description,
                "vid": f"{port.vid:04X}",
                "pid": f"{port.pid:04X}",
                "matches": vid is not None
                and pid is not None
                and port.vid == vid
                and port.pid == pid
                and (not serial_number or port.serial_number == serial_number),
            }
        )
    matches = [port for port in ports if port["matches"]]
    return {
        "ports": ports,
        "candidate": matches[0] if len(matches) == 1 else None,
        "ambiguous": len(matches) > 1,
        "protocol_verified": False,
    }
