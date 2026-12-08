import itertools
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from app.timeutil import iso_z
from app.trust.signing import generate_keypair, sign_message

START = datetime(2026, 6, 15, 10, 0, 0, tzinfo=timezone.utc)


class Edge:
    def __init__(
        self, device_id: str, client: Any, rated_kw: float = 10.0, dtype: str = "ev", owner: str = "OWN-001"
    ) -> None:
        self.device_id = device_id
        self.client = client
        self.rated_kw = rated_kw
        self.dtype = dtype
        self.owner = owner
        self.seed, self.public = generate_keypair()
        self.counter = itertools.count(1)
        self.key_version = 1

    def register(self, token: str = "test-enroll") -> Any:
        return self.client.post(
            "/v1/devices/register",
            json={
                "device_id": self.device_id,
                "type": self.dtype,
                "owner_id": self.owner,
                "rated_kw": self.rated_kw,
                "public_key": self.public,
                "enrollment_token": token,
            },
        )

    def reading(
        self, ts: datetime, kw: float, flex: float = 5.0, nonce: Optional[str] = None
    ) -> dict[str, Any]:
        msg = {
            "device_id": self.device_id,
            "ts": iso_z(ts),
            "kw": kw,
            "flex_capacity_kw": flex,
            "state": {"soc": 0.5},
            "nonce": nonce or f"{self.device_id}-{next(self.counter)}",
            "key_version": self.key_version,
        }
        msg["signature"] = sign_message(msg, self.seed)
        return msg

    def send(self, ts: datetime, kw: float, flex: float = 5.0) -> Any:
        return self.client.post("/v1/readings", json=self.reading(ts, kw, flex))

    def ack(
        self, command_id: str, accepted: bool = True, reason: Optional[str] = None, applied: float = 0.0
    ) -> Any:
        msg = {
            "command_id": command_id,
            "device_id": self.device_id,
            "accepted": accepted,
            "reason": reason,
            "applied_kw": applied,
            "ts": iso_z(START),
            "nonce": f"ack-{next(self.counter)}",
        }
        msg["signature"] = sign_message(msg, self.seed)
        return self.client.post(f"/v1/commands/{command_id}/ack", json=msg)


def at(minutes: int) -> datetime:
    return START + timedelta(minutes=minutes)
