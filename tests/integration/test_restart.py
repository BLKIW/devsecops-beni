from backend.app import create_app


def test_simulation_restores_settings_without_resuming_heat(tmp_path):
    path = tmp_path / "restart.sqlite3"
    application = create_app(path, mode="simulation", worker=False)
    client = application.test_client()
    settings = {"setpoint": 46, "kp": 13, "mode": "manual", "power": 40}
    assert client.post("/api/commands/configure", json=settings).status_code == 200
    assert client.post("/api/commands/start", json={}).json["running"]
    application.extensions["beni_service"].engine.dispose()

    replacement = create_app(path, mode="simulation", worker=False)
    try:
        state = replacement.test_client().get("/api/state").json
        assert {key: state[key] for key in settings} == settings
        assert not state["running"]
        assert state["output"] == 0
    finally:
        replacement.extensions["beni_service"].engine.dispose()
