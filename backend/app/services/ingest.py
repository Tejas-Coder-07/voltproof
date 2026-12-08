import logging
from typing import Any

from ..db.models import Device, Reading
from ..errors import ApiError
from ..runtime import Runtime
from ..security.anomaly import ATTACK_SCENARIO, REJECTION_MAP, record_anomaly
from ..security.trust_score import penalize, recover
from ..timeutil import as_utc, iso_z
from ..trust.verify import REJECTION_HTTP, Rejection, verify_reading

log = logging.getLogger("voltproof.ingest")


def handle_rejection(rt: Runtime, rej: Rejection) -> None:
    kind, severity, penalized = REJECTION_MAP[rej.code]
    with rt.session() as s:
        detail = {"code": rej.code, "message": rej.message, **rej.detail}
        device_id = rej.device_id
        row = record_anomaly(s, kind, severity, device_id, detail)
        quarantined = False
        if penalized and device_id:
            device = s.get(Device, device_id)
            if device is not None:
                quarantined = penalize(s, device, severity, rt.settings)
        s.commit()
        anomaly_id = row.id
    rt.bus.publish(
        "reading_rejected",
        {"device_id": device_id or rej.detail.get("claimed_device_id"), "reason": rej.code},
    )
    rt.bus.publish(
        "anomaly",
        {
            "id": anomaly_id,
            "kind": kind,
            "severity": severity,
            "device_id": device_id or rej.detail.get("claimed_device_id"),
        },
    )
    scenario = ATTACK_SCENARIO.get(rej.code)
    if scenario:
        rt.bus.publish("attack_blocked", {"scenario": scenario, "reason": rej.code.lower()})
    if quarantined:
        rt.bus.publish("device_quarantined", {"device_id": device_id})


def ingest_reading(rt: Runtime, raw: Any) -> dict[str, Any]:
    with rt.session() as s:
        try:
            verified = verify_reading(raw, s, rt.settings, rt.clock, rt.limiter)
        except Rejection as rej:
            s.rollback()
            handle_rejection(rt, rej)
            raise ApiError(rej.code, rej.message, REJECTION_HTTP[rej.code]) from None
        reading = verified.reading
        ts = as_utc(reading.ts)
        s.add(
            Reading(
                device_id=reading.device_id,
                ts=ts,
                kw=reading.kw,
                flex_capacity_kw=reading.flex_capacity_kw,
                state_json=reading.state,
                nonce=reading.nonce,
                signature=reading.signature,
                raw_json=verified.raw,
                verified=True,
            )
        )
        recover(s, verified.device)
        s.commit()
    rt.clock.observe(ts)
    rt.bus.publish("reading_accepted", {"device_id": reading.device_id, "kw": reading.kw, "ts": iso_z(ts)})
    return {"status": "accepted", "device_id": reading.device_id, "ts": iso_z(ts)}
