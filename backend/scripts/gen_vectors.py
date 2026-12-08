import base64
import json
from pathlib import Path

from nacl.signing import SigningKey

from app.trust.canonical import canonical_bytes
from app.trust.signing import sign_message

SEED = bytes(range(32))
seed_b64 = base64.b64encode(SEED).decode()
public_b64 = base64.b64encode(bytes(SigningKey(SEED).verify_key)).decode()

messages = [
    {
        "device_id": "EV-001",
        "ts": "2026-06-15T10:00:00.000Z",
        "kw": 7.2,
        "flex_capacity_kw": 3.0,
        "state": {"soc": 0.65},
        "nonce": "a1b2c3",
        "key_version": 1,
    },
    {
        "command_id": "CMD-1001",
        "event_id": "EVT-01",
        "device_id": "EV-001",
        "action": "reduce",
        "target_kw": 3.5,
        "expires_at": "2026-06-15T10:06:00.000Z",
        "nonce": "f9e8d7",
    },
    {
        "device_id": "AC-002",
        "ts": "2026-06-15T10:01:00.000Z",
        "kw": 0,
        "flex_capacity_kw": 1.25,
        "state": {"temp": 24.5, "on": True, "note": None, "name": "caf\u00e9"},
        "nonce": "zz",
        "key_version": 1,
    },
]

vectors = []
for message in messages:
    signature = sign_message(message, seed_b64)
    vectors.append(
        {
            "message": message,
            "canonical": canonical_bytes(message).decode("utf-8"),
            "signature": signature,
        }
    )

out = {"seed_b64": seed_b64, "public_key_b64": public_b64, "vectors": vectors}
Path("tests/vectors/signing_vectors.json").write_text(
    json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
)
print("written")
