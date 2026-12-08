import base64
import binascii
from typing import Any

from nacl.exceptions import BadSignatureError
from nacl.signing import SigningKey, VerifyKey

from .canonical import canonical_bytes


def generate_keypair() -> tuple[str, str]:
    key = SigningKey.generate()
    return (
        base64.b64encode(bytes(key)).decode("ascii"),
        base64.b64encode(bytes(key.verify_key)).decode("ascii"),
    )


def public_from_seed(seed_b64: str) -> str:
    key = SigningKey(base64.b64decode(seed_b64, validate=True))
    return base64.b64encode(bytes(key.verify_key)).decode("ascii")


def sign_message(message: dict[str, Any], seed_b64: str) -> str:
    key = SigningKey(base64.b64decode(seed_b64, validate=True))
    return base64.b64encode(key.sign(canonical_bytes(message)).signature).decode("ascii")


def verify_message(message: dict[str, Any], public_b64: str) -> bool:
    signature = message.get("signature")
    if not isinstance(signature, str):
        return False
    try:
        verify_key = VerifyKey(base64.b64decode(public_b64, validate=True))
        verify_key.verify(canonical_bytes(message), base64.b64decode(signature, validate=True))
    except (BadSignatureError, ValueError, binascii.Error, TypeError):
        return False
    return True


def valid_public_key(public_b64: str) -> bool:
    try:
        return len(base64.b64decode(public_b64, validate=True)) == 32
    except (ValueError, binascii.Error):
        return False
