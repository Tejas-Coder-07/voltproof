import importlib
import logging
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

from ..config import Settings
from . import stubs

log = logging.getLogger("voltproof.engines")

REPO_ROOT = Path(__file__).resolve().parents[3]

CANDIDATES: dict[str, list[tuple[str, str]]] = {
    "forecast": [
        ("backend.forecast.predict", "get_forecast"),
        ("app.core_engines.forecast.predict", "get_forecast"),
    ],
    "optimize": [
        ("backend.optimizer.solve", "optimize_dispatch"),
        ("app.core_engines.optimizer.solve", "optimize_dispatch"),
    ],
    "blast_cap": [
        ("backend.security.blast_limiter", "apply_blast_cap"),
        ("app.core_engines.security.blast_limiter", "apply_blast_cap"),
    ],
    "check_fake_flex": [
        ("backend.security.anomaly", "check_fake_flex"),
        ("app.core_engines.security.anomaly", "check_fake_flex"),
    ],
    "submit_proof": [("chain_client.client", "submit_proof")],
}


@dataclass
class Engines:
    forecast: Callable[[list[dict[str, Any]]], dict[str, Any]]
    optimize: Callable[[float, list[dict[str, Any]]], list[dict[str, Any]]]
    blast_cap: Callable[..., list[dict[str, Any]]]
    check_fake_flex: Callable[[float, float], bool]
    submit_proof: Callable[[str, str, str, int, str], str]
    sources: dict[str, str] = field(default_factory=dict)


def _import_real(name: str) -> Callable[..., Any] | None:
    if str(REPO_ROOT) not in sys.path:
        sys.path.insert(0, str(REPO_ROOT))
    for module_name, attr in CANDIDATES[name]:
        try:
            module = importlib.import_module(module_name)
            return getattr(module, attr)
        except Exception as exc:
            log.info("engine %s not available from %s: %s", name, module_name, exc)
    return None


def load_engines(settings: Settings, use_real: bool = True) -> Engines:
    fallbacks: dict[str, Callable[..., Any]] = {
        "forecast": stubs.make_stub_forecast(settings),
        "optimize": stubs.stub_optimize,
        "blast_cap": stubs.make_stub_blast_cap(settings),
        "check_fake_flex": stubs.make_stub_check_fake_flex(settings),
        "submit_proof": stubs.stub_submit_proof,
    }
    chosen: dict[str, Callable[..., Any]] = {}
    sources: dict[str, str] = {}
    for name, fallback in fallbacks.items():
        real = _import_real(name) if use_real else None
        if real is not None:
            chosen[name] = real
            sources[name] = "m3"
        elif settings.allow_stub_engines:
            log.warning("engine %s is using the stub implementation", name)
            chosen[name] = fallback
            sources[name] = "stub"
        else:
            raise RuntimeError(f"engine {name} is unavailable and stubs are disabled")
    return Engines(
        forecast=chosen["forecast"],
        optimize=chosen["optimize"],
        blast_cap=chosen["blast_cap"],
        check_fake_flex=chosen["check_fake_flex"],
        submit_proof=chosen["submit_proof"],
        sources=sources,
    )
