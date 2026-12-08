import pytest
from fastapi.testclient import TestClient

from app.main import create_app

from .conftest import build_settings
from .test_orchestrator import drive, fleet


def make_real_app():
    app = create_app(build_settings(), use_real_engines=True)
    sources = app.state.rt.engines.sources
    for name in ("forecast", "optimize", "blast_cap", "check_fake_flex"):
        if sources[name] != "m3":
            pytest.skip("M3 engines are not importable in this checkout")
    app.state.rt.engines.submit_proof = lambda *args: "0xFAKECHAIN" + "0" * 53
    app.state.rt.engines.sources["submit_proof"] = "m3"
    return app


def test_real_engines_run_a_full_cycle():
    app = make_real_app()
    with TestClient(app) as client:
        edges = fleet(client)
        drive(client, app, edges, 6, dip_from=100)
        created = client.post("/v1/events", json={"target_reduction_kw": 30})
        assert created.status_code == 201
        plan = [m for m in app.state.rt.bus.history if m["type"] == "plan_created"][-1]["payload"]
        assert sum(i["target_kw"] for i in plan["items"]) > 0
        forecast = [m for m in app.state.rt.bus.history if m["type"] == "forecast"][-1]["payload"]
        assert forecast["status"] != "insufficient_history"
        assert forecast["points"] and "predicted_gap_kw" in forecast["points"][0]
