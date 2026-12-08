import os
from types import SimpleNamespace

from app.config import Settings
from app.main import _deploy_contracts


def test_deploy_contracts_parses_addresses_and_updates_runtime_env(monkeypatch):
    credit_address = "0x" + "1" * 40
    registry_address = "0x" + "2" * 40
    output = (
        f"FlexCredit deployed to: {credit_address}\n"
        f"VoltProofRegistry deployed to: {registry_address}\n"
    )
    calls = []

    def fake_run(command, **kwargs):
        calls.append((command, kwargs))
        return SimpleNamespace(stdout=output, stderr="", returncode=0)

    monkeypatch.setattr("app.main.subprocess.run", fake_run)
    monkeypatch.setenv("REGISTRY_ADDRESS", "")
    monkeypatch.setenv("CREDIT_ADDRESS", "")
    settings = Settings(deploy_on_start=True)

    _deploy_contracts(settings)

    assert settings.registry_address == registry_address
    assert settings.credit_address == credit_address
    assert os.environ["REGISTRY_ADDRESS"] == registry_address
    assert os.environ["CREDIT_ADDRESS"] == credit_address
    assert calls[0][1]["timeout"] == 180
