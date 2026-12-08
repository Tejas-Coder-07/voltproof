import secrets
import uuid
from datetime import datetime, timedelta
from typing import Any, Optional

from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db.models import Command
from ..errors import ApiError
from ..runtime import Runtime
from ..schemas import SignedAck
from ..timeutil import as_utc, iso_z
from ..trust.signing import sign_message, verify_message
from ..trust.verify import REJECTION_HTTP, Rejection, consume_nonce, load_active_device
from .ingest import handle_rejection


def issue_command(
    s: Session,
    rt: Runtime,
    event_id: str,
    device_id: str,
    action: str,
    target_kw: float,
    sim_time: datetime,
) -> Command:
    expires_at = as_utc(sim_time) + timedelta(seconds=rt.settings.command_ttl_s)
    payload: dict[str, Any] = {
        "command_id": "CMD-" + uuid.uuid4().hex[:10].upper(),
        "event_id": event_id,
        "device_id": device_id,
        "action": action,
        "target_kw": round(float(target_kw), 6),
        "expires_at": iso_z(expires_at),
        "nonce": secrets.token_hex(8),
    }
    payload["signature"] = sign_message(payload, rt.backend_key.seed)
    row = Command(
        id=payload["command_id"],
        event_id=event_id,
        device_id=device_id,
        action=action,
        target_kw=payload["target_kw"],
        issued_at=as_utc(sim_time),
        expires_at=expires_at,
        nonce=payload["nonce"],
        signature=payload["signature"],
        payload_json=payload,
        status="pending",
    )
    s.add(row)
    s.flush()
    return row


def pending_commands(rt: Runtime, device_id: str) -> list[dict[str, Any]]:
    reference = rt.clock.reference()
    with rt.session() as s:
        rows = s.scalars(
            select(Command)
            .where(Command.device_id == device_id, Command.status == "pending")
            .order_by(Command.issued_at)
        ).all()
        out: list[dict[str, Any]] = []
        for row in rows:
            if reference is not None and as_utc(row.expires_at) < reference:
                row.status = "expired"
                continue
            row.status = "delivered"
            out.append(row.payload_json)
        s.commit()
    return out


def handle_ack(rt: Runtime, raw: Any) -> dict[str, Any]:
    with rt.session() as s:
        try:
            if not isinstance(raw, dict):
                raise Rejection("BAD_SCHEMA", "body must be a JSON object")
            claimed = raw.get("device_id") if isinstance(raw.get("device_id"), str) else None
            try:
                ack = SignedAck.model_validate(raw)
            except ValidationError as exc:
                raise Rejection(
                    "BAD_SCHEMA",
                    "ack does not match the schema",
                    None,
                    {
                        "claimed_device_id": claimed,
                        "errors": exc.errors(include_url=False, include_context=False, include_input=False),
                    },
                ) from None
            device = load_active_device(s, ack.device_id)
            if not verify_message(raw, device.public_key):
                raise Rejection(
                    "BAD_SIGNATURE", "signature check failed", None, {"claimed_device_id": device.id}
                )
            if not consume_nonce(s, device.id, "ack:" + ack.nonce):
                raise Rejection("REPLAY", "nonce already seen", None, {"claimed_device_id": device.id})
        except Rejection as rej:
            s.rollback()
            handle_rejection(rt, rej)
            raise ApiError(rej.code, rej.message, REJECTION_HTTP[rej.code]) from None
        command: Optional[Command] = s.get(Command, ack.command_id)
        if command is None or command.device_id != device.id:
            raise ApiError("UNKNOWN_COMMAND", "command not found for this device", 404)
        if command.status in ("acked", "refused"):
            raise ApiError("ALREADY_ACKED", "command already acknowledged", 409)
        command.status = "acked" if ack.accepted else "refused"
        command.refusal_reason = None if ack.accepted else (ack.reason or "refused")
        s.commit()
        payload = {
            "command_id": command.id,
            "device_id": device.id,
            "accepted": ack.accepted,
            "reason": ack.reason,
            "applied_kw": ack.applied_kw,
        }
    rt.bus.publish("command_acked", payload)
    return {"status": "ok", "command_id": ack.command_id}
