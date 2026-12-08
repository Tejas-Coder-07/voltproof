from typing import Any, Optional

from ..db.models import Anomaly, Command, Device, Event, Proof, Reading
from ..timeutil import as_utc, iso_z


def reading_dict(r: Reading) -> dict[str, Any]:
    return {
        "id": r.id,
        "device_id": r.device_id,
        "ts": iso_z(r.ts),
        "kw": r.kw,
        "flex_capacity_kw": r.flex_capacity_kw,
        "state": r.state_json,
        "received_at": iso_z(r.received_at),
    }


def device_dict(d: Device, last: Optional[Reading] = None, state: str = "idle") -> dict[str, Any]:
    return {
        "id": d.id,
        "owner_id": d.owner_id,
        "feeder_id": d.feeder_id,
        "type": d.type,
        "rated_kw": d.rated_kw,
        "opt_in": d.opt_in,
        "status": d.status,
        "key_version": d.key_version,
        "trust_score": d.trust_score,
        "comfort_floor": d.comfort_floor_json,
        "last_flex_at": iso_z(d.last_flex_at) if d.last_flex_at else None,
        "created_at": iso_z(d.created_at),
        "state": state,
        "last_reading": None
        if last is None
        else {"ts": iso_z(last.ts), "kw": last.kw, "flex_capacity_kw": last.flex_capacity_kw},
    }


def event_dict(e: Event) -> dict[str, Any]:
    return {
        "id": e.id,
        "feeder_id": e.feeder_id,
        "status": e.status,
        "started_at": iso_z(e.started_at),
        "ended_at": iso_z(e.ended_at) if e.ended_at else None,
        "duration_min": e.duration_min,
        "target_reduction_kw": e.target_reduction_kw,
        "achieved_reduction_kw": e.achieved_reduction_kw,
    }


def command_dict(c: Command) -> dict[str, Any]:
    return {
        "command_id": c.id,
        "event_id": c.event_id,
        "device_id": c.device_id,
        "action": c.action,
        "target_kw": c.target_kw,
        "issued_at": iso_z(c.issued_at),
        "expires_at": iso_z(c.expires_at),
        "status": c.status,
        "refusal_reason": c.refusal_reason,
    }


def proof_dict(p: Proof, include_payload: bool = False) -> dict[str, Any]:
    out: dict[str, Any] = {
        "id": p.id,
        "event_id": p.event_id,
        "device_id": p.device_id,
        "baseline_kwh": p.baseline_kwh,
        "actual_kwh": p.actual_kwh,
        "flex_kwh": p.flex_kwh,
        "proof_hash": p.proof_hash,
        "readings_root": p.readings_root,
        "tx_hash": p.tx_hash,
        "credits_minted": p.credits_minted,
        "chain_stub": p.chain_stub,
        "status": p.status,
        "created_at": iso_z(p.created_at),
    }
    if include_payload:
        out["payload"] = p.payload_json
    return out


def anomaly_dict(a: Anomaly) -> dict[str, Any]:
    return {
        "id": a.id,
        "device_id": a.device_id,
        "kind": a.kind,
        "severity": a.severity,
        "detail": a.detail_json,
        "created_at": iso_z(as_utc(a.created_at)),
    }
