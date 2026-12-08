"""Ed25519-signing Edge Agent representing a distributed energy resource."""

from __future__ import annotations

import base64
import json
import math
import secrets
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from nacl.signing import SigningKey


def _format_number(value: int | float) -> str:
    number = float(value)
    if not math.isfinite(number):
        raise ValueError("non-finite number in payload")
    text = f"{number:.6f}"
    if text == "-0.000000":
        return "0.000000"
    return text


def _encode_canonical(value: Any) -> str:
    if value is None:
        return "null"
    if value is True:
        return "true"
    if value is False:
        return "false"
    if isinstance(value, (int, float)):
        return _format_number(value)
    if isinstance(value, str):
        return json.dumps(value, ensure_ascii=False)
    if isinstance(value, (list, tuple)):
        return "[" + ",".join(_encode_canonical(item) for item in value) + "]"
    if isinstance(value, dict):
        parts = [
            json.dumps(str(key), ensure_ascii=False) + ":" + _encode_canonical(value[key])
            for key in sorted(value.keys(), key=str)
        ]
        return "{" + ",".join(parts) + "}"
    raise TypeError(f"Unsupported type for canonical JSON: {type(value).__name__}")


def canonical_bytes(payload: dict[str, Any]) -> bytes:
    """Serialize payload as canonical UTF-8 JSON (sorted keys, no whitespace, 6-decimal numbers)."""
    body = {k: v for k, v in payload.items() if k != "signature"}
    return _encode_canonical(body).encode("utf-8")


class EdgeAgent:
    """Simulated DER edge device that signs telemetry readings with an Ed25519 keypair."""

    def __init__(
        self,
        device_id: str,
        device_type: str = "ev",
        base_kw: float = 7.0,
        flex_capacity_kw: float = 3.0,
        key_version: int = 1,
        key_dir: Optional[Path] = None,
    ) -> None:
        self.device_id = device_id
        self.device_type = device_type
        self.base_kw = float(base_kw)
        self.flex_capacity_kw = float(flex_capacity_kw)
        self.key_version = int(key_version)

        # Load persisted Ed25519 key if key_dir is given, else generate one in memory.
        if key_dir is not None:
            key_dir.mkdir(parents=True, exist_ok=True)
            key_file = key_dir / f"{device_id}.key"
            if key_file.exists():
                seed = base64.b64decode(key_file.read_text(encoding="utf-8").strip())
                self._signing_key = SigningKey(seed)
            else:
                self._signing_key = SigningKey.generate()
                key_file.write_text(
                    base64.b64encode(bytes(self._signing_key)).decode("ascii"),
                    encoding="utf-8",
                )
        else:
            self._signing_key = SigningKey.generate()

        self.verify_key = self._signing_key.verify_key
        self.public_key: str = base64.b64encode(bytes(self.verify_key)).decode("ascii")

    @staticmethod
    def _utc_timestamp() -> str:
        now = datetime.now(timezone.utc)
        return now.strftime("%Y-%m-%dT%H:%M:%S.") + f"{now.microsecond // 1000:03d}Z"

    def build_and_sign_reading(
        self,
        kw: float,
        flex_capacity_kw: float,
        state: dict[str, Any],
    ) -> dict[str, Any]:
        """Construct a telemetry reading, canonicalize it, and attach an Ed25519 signature."""
        reading: dict[str, Any] = {
            "device_id": self.device_id,
            "ts": self._utc_timestamp(),
            "kw": float(kw),
            "flex_capacity_kw": float(flex_capacity_kw),
            "state": dict(state),
            "nonce": secrets.token_hex(16),
            "key_version": self.key_version,
        }
        payload_bytes = canonical_bytes(reading)
        signature = self._signing_key.sign(payload_bytes).signature
        reading["signature"] = base64.b64encode(signature).decode("ascii")
        return reading

    def build_and_sign_ack(
        self,
        command_id: str,
        accepted: bool,
        applied_kw: float,
        reason: Optional[str] = None,
    ) -> dict[str, Any]:
        """Construct and sign a command acknowledgment matching SignedAck."""
        ack: dict[str, Any] = {
            "command_id": command_id,
            "device_id": self.device_id,
            "accepted": bool(accepted),
            "reason": reason,
            "applied_kw": float(applied_kw),
            "ts": self._utc_timestamp(),
            "nonce": secrets.token_hex(16),
        }
        payload_bytes = canonical_bytes(ack)
        signature = self._signing_key.sign(payload_bytes).signature
        ack["signature"] = base64.b64encode(signature).decode("ascii")
        return ack
