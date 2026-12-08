from typing import Any, Optional

from sqlalchemy.orm import Session

from ..db.models import Anomaly

REJECTION_MAP: dict[str, tuple[str, str, bool]] = {
    "BAD_SCHEMA": ("tamper", "low", False),
    "UNKNOWN_DEVICE": ("spoof", "medium", False),
    "DEVICE_BLOCKED": ("spoof", "low", False),
    "STALE_KEY": ("forged_sig", "low", False),
    "BAD_SIGNATURE": ("forged_sig", "high", False),
    "CLOCK_SKEW": ("replay", "low", False),
    "REPLAY": ("replay", "medium", False),
    "RATE_LIMITED": ("flood", "medium", True),
    "OUT_OF_RANGE": ("tamper", "medium", True),
}

ATTACK_SCENARIO = {
    "UNKNOWN_DEVICE": "spoofed_device",
    "BAD_SIGNATURE": "forged_signature",
    "REPLAY": "replay_reading",
    "CLOCK_SKEW": "replay_reading",
    "RATE_LIMITED": "rate_flood",
    "OUT_OF_RANGE": "tamper_payload",
}


def record_anomaly(
    session: Session,
    kind: str,
    severity: str,
    device_id: Optional[str],
    detail: dict[str, Any],
) -> Anomaly:
    row = Anomaly(kind=kind, severity=severity, device_id=device_id, detail_json=detail)
    session.add(row)
    session.flush()
    return row
