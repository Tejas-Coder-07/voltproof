from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy import select

from ..db.models import Command, Event
from ..deps import get_rt
from ..errors import ApiError
from ..runtime import Runtime
from ..schemas import ManualEvent
from ..services.queries import active_event, latest_meter
from ..services.serializers import command_dict, event_dict
from ..timeutil import as_utc

router = APIRouter(tags=["events"])


@router.post("/events", status_code=201)
def create_event(body: ManualEvent, rt: Runtime = Depends(get_rt)) -> dict:
    feeder_id = body.feeder_id or rt.settings.feeder_id
    orchestrator = rt.orchestrator
    if orchestrator is None:
        raise ApiError("ORCHESTRATOR_OFF", "orchestrator is not running", 503)
    with orchestrator.lock, rt.session() as s:
        meter = latest_meter(s, feeder_id)
        if meter is None:
            raise ApiError("NO_METER_DATA", "no feeder meter data yet", 409)
        if active_event(s, feeder_id) is not None:
            raise ApiError("EVENT_ACTIVE", "an event is already active on this feeder", 409)
        event = orchestrator.start_event(
            s, body.target_reduction_kw, as_utc(meter.ts), meter, body.duration_min
        )
        if event is None:
            raise ApiError("NO_PLAN", "no eligible devices could be dispatched", 409)
        return event_dict(event)


@router.get("/events")
def list_events(status: Optional[str] = None, rt: Runtime = Depends(get_rt)) -> list[dict]:
    with rt.session() as s:
        stmt = select(Event).order_by(Event.started_at.desc())
        if status:
            stmt = stmt.where(Event.status == status)
        return [event_dict(e) for e in s.scalars(stmt).all()]


@router.get("/events/{event_id}")
def get_event(event_id: str, rt: Runtime = Depends(get_rt)) -> dict:
    with rt.session() as s:
        event = s.get(Event, event_id)
        if event is None:
            raise ApiError("NOT_FOUND", "event not found", 404)
        commands = s.scalars(
            select(Command).where(Command.event_id == event_id).order_by(Command.issued_at)
        ).all()
        return {**event_dict(event), "plan": event.plan_json, "commands": [command_dict(c) for c in commands]}


@router.post("/events/{event_id}/cancel")
def cancel_event(event_id: str, rt: Runtime = Depends(get_rt)) -> dict:
    orchestrator = rt.orchestrator
    if orchestrator is None:
        raise ApiError("ORCHESTRATOR_OFF", "orchestrator is not running", 503)
    with rt.session() as s:
        event = s.get(Event, event_id)
        if event is None:
            raise ApiError("NOT_FOUND", "event not found", 404)
        if event.status != "active":
            raise ApiError("NOT_ACTIVE", "only active events can be cancelled", 409)
        meter = latest_meter(s, event.feeder_id)
        sim_time = as_utc(meter.ts) if meter else as_utc(event.started_at)
        orchestrator.cancel(s, event, sim_time)
        return event_dict(event)
