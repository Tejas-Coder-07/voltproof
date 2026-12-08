from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Request
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import select

from ..db.models import Event, FeederMeter, Reading
from ..deps import get_rt
from ..errors import ApiError
from ..runtime import Runtime
from ..services.ingest import ingest_reading
from ..services.queries import active_event, latest_meter
from ..services.serializers import event_dict, reading_dict
from ..timeutil import iso_z

router = APIRouter(tags=["readings"])


@router.post("/readings", status_code=202)
async def post_reading(request: Request, rt: Runtime = Depends(get_rt)) -> dict:
    try:
        raw = await request.json()
    except Exception:
        raw = None
    return await run_in_threadpool(ingest_reading, rt, raw)


@router.get("/readings")
def list_readings(
    device: Optional[str] = None,
    from_: Optional[datetime] = None,
    to: Optional[datetime] = None,
    limit: int = 200,
    rt: Runtime = Depends(get_rt),
) -> list[dict]:
    limit = max(1, min(limit, 2000))
    with rt.session() as s:
        stmt = select(Reading).order_by(Reading.id.desc()).limit(limit)
        if device:
            stmt = stmt.where(Reading.device_id == device)
        if from_:
            stmt = stmt.where(Reading.ts >= from_)
        if to:
            stmt = stmt.where(Reading.ts <= to)
        return [reading_dict(r) for r in s.scalars(stmt).all()]


@router.get("/feeders/{feeder_id}/state")
def feeder_state(feeder_id: str, rt: Runtime = Depends(get_rt)) -> dict:
    with rt.session() as s:
        meter: Optional[FeederMeter] = latest_meter(s, feeder_id)
        event: Optional[Event] = active_event(s, feeder_id)
        if meter is None:
            raise ApiError("NO_METER_DATA", "no feeder meter data yet", 404)
        orchestrator = rt.orchestrator
        return {
            "feeder_id": feeder_id,
            "sim_time": iso_z(meter.ts),
            "demand_kw": meter.demand_kw,
            "clean_supply_kw": meter.clean_supply_kw,
            "gap_kw": meter.gap_kw,
            "max_import_kw": meter.max_import_kw or rt.settings.feeder_max_import_kw,
            "active_event": event_dict(event) if event else None,
            "forecast": orchestrator.last_forecast if orchestrator else None,
        }
