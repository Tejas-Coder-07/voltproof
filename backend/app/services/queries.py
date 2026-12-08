from datetime import datetime
from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db.models import Command, Device, Event, FeederMeter, Reading


def latest_meter(s: Session, feeder_id: str) -> Optional[FeederMeter]:
    return s.scalars(
        select(FeederMeter).where(FeederMeter.feeder_id == feeder_id).order_by(FeederMeter.id.desc()).limit(1)
    ).first()


def meter_history(s: Session, feeder_id: str, limit: int) -> list[FeederMeter]:
    rows = s.scalars(
        select(FeederMeter)
        .where(FeederMeter.feeder_id == feeder_id)
        .order_by(FeederMeter.id.desc())
        .limit(limit)
    ).all()
    return list(reversed(rows))


def active_event(s: Session, feeder_id: str) -> Optional[Event]:
    return s.scalars(
        select(Event)
        .where(Event.feeder_id == feeder_id, Event.status == "active")
        .order_by(Event.started_at)
        .limit(1)
    ).first()


def latest_readings(s: Session, device_ids: Optional[list[str]] = None) -> dict[str, Reading]:
    sub = select(func.max(Reading.id)).group_by(Reading.device_id)
    stmt = select(Reading).where(Reading.id.in_(sub))
    if device_ids is not None:
        stmt = stmt.where(Reading.device_id.in_(device_ids))
    return {r.device_id: r for r in s.scalars(stmt).all()}


def readings_before(s: Session, device_id: str, until: datetime, limit: int) -> list[Reading]:
    rows = s.scalars(
        select(Reading)
        .where(Reading.device_id == device_id, Reading.ts <= until)
        .order_by(Reading.ts.desc(), Reading.id.desc())
        .limit(limit)
    ).all()
    return list(reversed(rows))


def readings_between(s: Session, device_id: str, start: datetime, end: datetime) -> list[Reading]:
    return list(
        s.scalars(
            select(Reading)
            .where(Reading.device_id == device_id, Reading.ts >= start, Reading.ts <= end)
            .order_by(Reading.ts, Reading.id)
        ).all()
    )


def device_states(s: Session, devices: list[Device]) -> dict[str, str]:
    states: dict[str, str] = {}
    active_ids = [e.id for e in s.scalars(select(Event).where(Event.status == "active")).all()]
    flexing: dict[str, str] = {}
    if active_ids:
        for c in s.scalars(
            select(Command).where(Command.event_id.in_(active_ids), Command.action != "restore")
        ).all():
            if c.status == "refused":
                flexing[c.device_id] = "refused"
            elif flexing.get(c.device_id) != "refused":
                flexing[c.device_id] = "shifting"
    for d in devices:
        if d.status != "active":
            states[d.id] = d.status
        else:
            states[d.id] = flexing.get(d.id, "idle")
    return states
