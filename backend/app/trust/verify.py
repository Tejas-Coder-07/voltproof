from dataclasses import dataclass
from typing import Any, Optional

from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import Settings
from ..db.models import Device, Nonce
from ..schemas import SignedReading
from ..timeutil import as_utc, utcnow
from .clock import SimClock
from .rate_limiter import RateLimiter
from .signing import verify_message

REJECTION_HTTP = {
    "BAD_SCHEMA": 422,
    "UNKNOWN_DEVICE": 403,
    "DEVICE_BLOCKED": 403,
    "STALE_KEY": 401,
    "BAD_SIGNATURE": 401,
    "CLOCK_SKEW": 400,
    "REPLAY": 409,
    "RATE_LIMITED": 429,
    "OUT_OF_RANGE": 422,
}


class Rejection(Exception):
    def __init__(
        self,
        code: str,
        message: str,
        device_id: Optional[str] = None,
        detail: Optional[dict[str, Any]] = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.device_id = device_id
        self.detail = detail or {}


@dataclass
class VerifiedReading:
    reading: SignedReading
    device: Device
    raw: dict[str, Any]


def consume_nonce(session: Session, device_id: str, nonce: str) -> bool:
    if session.get(Nonce, (device_id, nonce)) is not None:
        return False
    session.add(Nonce(device_id=device_id, nonce=nonce, seen_at=utcnow()))
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        return False
    return True


def clock_skewed(delta_s: float, settings: Settings) -> bool:
    if settings.clock_mode == "wall":
        return abs(delta_s) > settings.max_clock_skew_s
    return delta_s < -settings.max_clock_skew_s


def load_active_device(session: Session, device_id: str) -> Device:
    device = session.get(Device, device_id)
    if device is None:
        raise Rejection("UNKNOWN_DEVICE", "device is not registered", None, {"claimed_device_id": device_id})
    if device.status != "active":
        raise Rejection("DEVICE_BLOCKED", "device is " + device.status, device_id)
    return device


def verify_reading(
    raw: Any,
    session: Session,
    settings: Settings,
    clock: SimClock,
    limiter: RateLimiter,
) -> VerifiedReading:
    if not isinstance(raw, dict):
        raise Rejection("BAD_SCHEMA", "body must be a JSON object")
    claimed = raw.get("device_id") if isinstance(raw.get("device_id"), str) else None
    try:
        reading = SignedReading.model_validate(raw)
    except ValidationError as exc:
        raise Rejection(
            "BAD_SCHEMA",
            "reading does not match the schema",
            None,
            {
                "claimed_device_id": claimed,
                "errors": exc.errors(include_url=False, include_context=False, include_input=False),
            },
        ) from None
    device = load_active_device(session, reading.device_id)
    if reading.key_version != device.key_version:
        raise Rejection("STALE_KEY", "key_version does not match the registry", device.id)
    if not verify_message(raw, device.public_key):
        raise Rejection("BAD_SIGNATURE", "signature check failed", None, {"claimed_device_id": device.id})
    ts = as_utc(reading.ts)
    reference = clock.reference()
    if reference is not None and clock_skewed((ts - reference).total_seconds(), settings):
        raise Rejection(
            "CLOCK_SKEW",
            "timestamp outside the allowed skew",
            device.id,
            {"ts": ts.isoformat(), "reference": reference.isoformat()},
        )
    if not consume_nonce(session, device.id, reading.nonce):
        raise Rejection("REPLAY", "nonce already seen", None, {"claimed_device_id": device.id})
    if not limiter.allow(device.id):
        raise Rejection("RATE_LIMITED", "too many readings", device.id)
    limit = device.rated_kw * 1.1
    if (
        reading.kw < 0
        or reading.kw > limit
        or reading.flex_capacity_kw < 0
        or reading.flex_capacity_kw > limit
    ):
        raise Rejection(
            "OUT_OF_RANGE",
            "value outside physical limits",
            device.id,
            {"kw": reading.kw, "flex_capacity_kw": reading.flex_capacity_kw, "rated_kw": device.rated_kw},
        )
    return VerifiedReading(reading=reading, device=device, raw=raw)
