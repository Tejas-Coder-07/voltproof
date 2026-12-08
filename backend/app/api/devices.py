import hmac
from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy import select

from ..db.models import Device
from ..deps import get_rt
from ..errors import ApiError
from ..runtime import Runtime
from ..schemas import DeviceRegister, RevokeBody
from ..services.queries import device_states, latest_readings
from ..services.serializers import device_dict
from ..trust.signing import valid_public_key

router = APIRouter(tags=["devices"])


@router.get("/backend-key")
def backend_key(rt: Runtime = Depends(get_rt)) -> dict:
    return {"algorithm": "ed25519", "public_key": rt.backend_key.public}


@router.post("/devices/register", status_code=201)
def register(body: DeviceRegister, rt: Runtime = Depends(get_rt)) -> dict:
    expected = rt.settings.enrollment_token
    if not expected:
        raise ApiError("ENROLLMENT_DISABLED", "enrollment token is not configured", 503)
    if not hmac.compare_digest(body.enrollment_token.encode(), expected.encode()):
        raise ApiError("BAD_ENROLLMENT_TOKEN", "invalid enrollment token", 401)
    if not valid_public_key(body.public_key):
        raise ApiError("BAD_PUBLIC_KEY", "public_key must be a base64 Ed25519 key", 422)
    with rt.session() as s:
        existing = s.get(Device, body.device_id)
        if existing is not None:
            if existing.public_key == body.public_key:
                return device_dict(existing)
            raise ApiError("DEVICE_EXISTS", "device already registered with a different key", 409)
        device = Device(
            id=body.device_id,
            owner_id=body.owner_id,
            feeder_id=body.feeder_id or rt.settings.feeder_id,
            type=body.type,
            rated_kw=body.rated_kw,
            opt_in=body.opt_in,
            status="active",
            public_key=body.public_key,
            key_version=body.key_version,
            comfort_floor_json=body.comfort_floor,
            trust_score=1.0,
        )
        s.add(device)
        s.commit()
        return device_dict(device)


@router.get("/devices")
def list_devices(
    feeder: Optional[str] = None,
    type: Optional[str] = None,
    status: Optional[str] = None,
    rt: Runtime = Depends(get_rt),
) -> list[dict]:
    with rt.session() as s:
        stmt = select(Device).order_by(Device.id)
        if feeder:
            stmt = stmt.where(Device.feeder_id == feeder)
        if type:
            stmt = stmt.where(Device.type == type)
        if status:
            stmt = stmt.where(Device.status == status)
        devices = list(s.scalars(stmt).all())
        latest = latest_readings(s, [d.id for d in devices])
        states = device_states(s, devices)
        return [device_dict(d, latest.get(d.id), states[d.id]) for d in devices]


@router.get("/devices/{device_id}")
def get_device(device_id: str, rt: Runtime = Depends(get_rt)) -> dict:
    with rt.session() as s:
        device = s.get(Device, device_id)
        if device is None:
            raise ApiError("NOT_FOUND", "device not found", 404)
        latest = latest_readings(s, [device.id])
        states = device_states(s, [device])
        return device_dict(device, latest.get(device.id), states[device.id])


@router.post("/devices/{device_id}/revoke")
def revoke(device_id: str, body: RevokeBody, rt: Runtime = Depends(get_rt)) -> dict:
    with rt.session() as s:
        device = s.get(Device, device_id)
        if device is None:
            raise ApiError("NOT_FOUND", "device not found", 404)
        device.status = "revoked"
        s.commit()
        rt.bus.publish("device_revoked", {"device_id": device_id, "reason": body.reason})
        return device_dict(device, None, "revoked")
