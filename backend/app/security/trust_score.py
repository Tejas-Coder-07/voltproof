from sqlalchemy.orm import Session

from ..config import Settings
from ..db.models import Device

SEVERITY_WEIGHT = {"low": 0.05, "medium": 0.15, "high": 0.4}


def penalize(session: Session, device: Device, severity: str, settings: Settings) -> bool:
    device.trust_score = round(max(0.0, device.trust_score - SEVERITY_WEIGHT[severity]), 4)
    quarantined = False
    if device.trust_score < settings.quarantine_trust and device.status == "active":
        device.status = "quarantined"
        quarantined = True
    session.flush()
    return quarantined


def recover(session: Session, device: Device) -> None:
    if device.status == "active" and device.trust_score < 1.0:
        device.trust_score = round(min(1.0, device.trust_score + 0.01), 4)
        session.flush()
