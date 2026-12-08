import hashlib
from typing import Any

from Crypto.Hash import keccak

from ..trust.canonical import canonical_bytes


def keccak_hex(data: bytes) -> str:
    return "0x" + keccak.new(digest_bits=256, data=data).hexdigest()


def device_hash(device_id: str, salt: str) -> str:
    return keccak_hex((salt + ":" + device_id).encode("utf-8"))


def proof_hash(payload: dict[str, Any]) -> str:
    return keccak_hex(canonical_bytes(payload))


def reading_leaf(raw: dict[str, Any]) -> bytes:
    signature = str(raw.get("signature", ""))
    return hashlib.sha256(canonical_bytes(raw) + signature.encode("utf-8")).digest()
