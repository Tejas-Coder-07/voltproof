import logging
import os
import subprocess
import sys
from pathlib import Path

from fastapi import APIRouter, Depends, FastAPI, Request

from ..db.models import Anomaly, Command, Event, FeederMeter, Nonce, Proof, Reading
from ..deps import get_rt, require_sim_token
from ..errors import ApiError
from ..runtime import Runtime
from ..timeutil import iso_z, utcnow

router = APIRouter(prefix="/scenarios", tags=["scenarios"])
simulator_router = APIRouter(prefix="/simulator", tags=["simulator"])
log = logging.getLogger("voltproof.simulator")
_SIMULATOR_ROOT = Path(__file__).resolve().parents[3] / "simulator"

SCENARIOS = [
    "cloud_pass",
    "evening_peak",
    "fake_flex",
    "botnet_burst",
    "replay_attack",
    "spoofed_device",
    "forged_signature",
    "replay_command",
    "rate_flood",
    "tamper_payload",
]


def require_demo(rt: Runtime) -> None:
    if not rt.settings.demo_mode:
        raise ApiError("DEMO_DISABLED", "scenario endpoints are disabled", 403)


@router.get("")
def list_scenarios(rt: Runtime = Depends(get_rt)) -> dict:
    return {"scenarios": SCENARIOS, "demo_mode": rt.settings.demo_mode}


@router.post("/reset")
def reset(rt: Runtime = Depends(get_rt)) -> dict:
    require_demo(rt)
    with rt.session() as s:
        for model in (Proof, Command, Event, Anomaly, Reading, FeederMeter, Nonce):
            s.query(model).delete()
        s.commit()
    rt.clock.reset()
    rt.scenarios.clear()
    if rt.orchestrator is not None:
        rt.orchestrator.reset()
    rt.bus.publish("reset", {})
    return {"status": "reset"}


@router.get("/pending", dependencies=[Depends(require_sim_token)])
def pending(rt: Runtime = Depends(get_rt)) -> list[dict]:
    items = list(rt.scenarios)
    rt.scenarios.clear()
    return items


@router.post("/{name}/start", status_code=202)
def start(name: str, rt: Runtime = Depends(get_rt)) -> dict:
    require_demo(rt)
    if name not in SCENARIOS:
        raise ApiError("UNKNOWN_SCENARIO", "unknown scenario", 404)
    item = {"name": name, "action": "start", "requested_at": iso_z(utcnow())}
    rt.scenarios.append(item)
    rt.bus.publish("scenario_requested", {"scenario": name})
    return item


@router.post("/{name}/stop", status_code=202)
def stop(name: str, rt: Runtime = Depends(get_rt)) -> dict:
    require_demo(rt)
    if name not in SCENARIOS:
        raise ApiError("UNKNOWN_SCENARIO", "unknown scenario", 404)
    item = {"name": name, "action": "stop", "requested_at": iso_z(utcnow())}
    rt.scenarios.append(item)
    return item


def _simulator_process(app: FastAPI) -> subprocess.Popen[bytes] | None:
    process = getattr(app.state, "simulator_process", None)
    if process is not None and process.poll() is not None:
        app.state.simulator_process = None
        return None
    return process


def stop_simulator_process(app: FastAPI) -> bool:
    with app.state.simulator_lock:
        process = _simulator_process(app)
        if process is None:
            return False
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=5)
        app.state.simulator_process = None
        log.info("Stopped simulator process pid=%s", process.pid)
        return True


def _simulator_python() -> str:
    if os.name == "nt":
        candidates = [_SIMULATOR_ROOT / "venv" / "Scripts" / "python.exe"]
    else:
        candidates = [_SIMULATOR_ROOT / "venv" / "bin" / "python"]
    return str(candidates[0]) if candidates[0].is_file() else sys.executable


@simulator_router.get("/status")
def simulator_status(request: Request) -> dict:
    with request.app.state.simulator_lock:
        process = _simulator_process(request.app)
        return {
            "status": "running" if process is not None else "stopped",
            "pid": process.pid if process is not None else None,
        }


@simulator_router.post("/start", status_code=202)
def start_simulator(request: Request, rt: Runtime = Depends(get_rt)) -> dict:
    require_demo(rt)
    with request.app.state.simulator_lock:
        process = _simulator_process(request.app)
        if process is not None:
            return {"status": "running", "pid": process.pid, "already_running": True}

        script = _SIMULATOR_ROOT / "sim" / "main.py"
        process = subprocess.Popen(
            [_simulator_python(), str(script)],
            cwd=str(_SIMULATOR_ROOT.parent),
        )
        request.app.state.simulator_process = process
        log.info("Started simulator process pid=%s", process.pid)
        return {"status": "running", "pid": process.pid, "already_running": False}


@simulator_router.post("/stop")
def stop_simulator(request: Request, rt: Runtime = Depends(get_rt)) -> dict:
    require_demo(rt)
    stopped = stop_simulator_process(request.app)
    return {"status": "stopped", "stopped": stopped}
