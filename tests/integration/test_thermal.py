from hypothesis import given
from hypothesis import strategies as st

from simulator.thermal import ThermalModel


@given(st.floats(min_value=0, max_value=100, allow_nan=False, allow_infinity=False))
def test_manual_output_remains_bounded(power):
    model = ThermalModel()
    model.apply("configure", {"mode": "manual", "power": power})
    model.apply("start", {})
    for _ in range(300):
        model.step()
        assert 0 <= model.output <= 100
    if model.fault:
        assert not model.running
        assert model.output == 0


def test_overheat_stops_output():
    model = ThermalModel(temperature=76, output=25, running=True)
    model.step()
    assert model.fault == "overheat"
    assert not model.running
    assert model.output == 0
