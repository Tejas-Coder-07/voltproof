import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.trust.signing import generate_keypair

from .helpers import Edge


def build_settings(**overrides) -> Settings:
    seed, _ = generate_keypair()
    values = dict(
        database_url="sqlite:///:memory:",
        orchestrator_enabled=False,
        backend_signing_key=seed,
        device_hash_salt="test-salt",
        enrollment_token="test-enroll",
        sim_token="test-sim",
        rate_limit_per_device_per_min=1000,
        event_duration_min=5,
        gap_trigger_kw=80.0,
        min_history=3,
        baseline_window=5,
    )
    values.update(overrides)
    return Settings(**values)


@pytest.fixture
def app_factory():
    def make(**overrides):
        app = create_app(build_settings(**overrides), use_real_engines=False)
        return app

    return make


@pytest.fixture
def app(app_factory):
    return app_factory()


@pytest.fixture
def client(app):
    with TestClient(app) as c:
        yield c


@pytest.fixture
def make_edge(client):
    def make(device_id: str, rated_kw: float = 10.0, dtype: str = "ev", owner: str = "OWN-001") -> Edge:
        edge = Edge(device_id, client, rated_kw, dtype, owner)
        response = edge.register()
        assert response.status_code == 201, response.text
        return edge

    return make
