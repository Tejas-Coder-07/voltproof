from fastapi import APIRouter, Depends

from ..db.models import Anomaly, Command, Event, FeederMeter, Nonce, Proof, Reading
from ..deps import get_rt, require_sim_token
from ..errors import ApiError
from ..runtime import Runtime
from ..timeutil import iso_z, utcnow

router = APIRouter(prefix="/scenarios", tags=["scenarios"])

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
