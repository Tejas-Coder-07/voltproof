import json
from pathlib import Path

import pytest

from app.trust.canonical import canonical_bytes
from app.trust.signing import generate_keypair, sign_message, valid_public_key, verify_message

VECTORS = json.loads((Path(__file__).parent / "vectors" / "signing_vectors.json").read_text(encoding="utf-8"))


def test_canonical_sorts_keys_and_drops_signature():
    a = {"b": 1, "a": "x", "signature": "zzz"}
    b = {"a": "x", "b": 1}
    assert canonical_bytes(a) == canonical_bytes(b) == b'{"a":"x","b":1.000000}'


def test_canonical_fixed_six_decimals_for_ints_and_floats():
    assert canonical_bytes({"v": 3}) == canonical_bytes({"v": 3.0}) == b'{"v":3.000000}'
    assert canonical_bytes({"v": 7.2}) == b'{"v":7.200000}'
    assert canonical_bytes({"v": -0.0}) == b'{"v":0.000000}'


def test_canonical_literals_nested_and_unicode():
    message = {"t": True, "f": False, "n": None, "l": [1, {"b": 2, "a": 1}], "s": "caf\u00e9"}
    assert canonical_bytes(message).decode("utf-8") == (
        '{"f":false,"l":[1.000000,{"a":1.000000,"b":2.000000}],"n":null,"s":"caf\u00e9","t":true}'
    )


def test_canonical_rejects_non_finite_and_unknown_types():
    with pytest.raises(ValueError):
        canonical_bytes({"v": float("nan")})
    with pytest.raises(TypeError):
        canonical_bytes({"v": object()})


def test_sign_verify_roundtrip_and_tamper():
    seed, public = generate_keypair()
    message = {"device_id": "EV-1", "kw": 1.5}
    message["signature"] = sign_message(message, seed)
    assert verify_message(message, public)
    tampered = {**message, "kw": 1.6}
    assert not verify_message(tampered, public)


def test_verify_rejects_wrong_key_and_garbage():
    seed, _ = generate_keypair()
    _, other_public = generate_keypair()
    message = {"a": 1}
    message["signature"] = sign_message(message, seed)
    assert not verify_message(message, other_public)
    assert not verify_message({"a": 1, "signature": "not-base64!!"}, other_public)
    assert not verify_message({"a": 1}, other_public)
    assert not verify_message(message, "bad-key")


def test_valid_public_key():
    _, public = generate_keypair()
    assert valid_public_key(public)
    assert not valid_public_key("AAAA")
    assert not valid_public_key("***")


@pytest.mark.parametrize("vector", VECTORS["vectors"])
def test_published_vectors_hold(vector):
    message = vector["message"]
    assert canonical_bytes(message).decode("utf-8") == vector["canonical"]
    assert sign_message(message, VECTORS["seed_b64"]) == vector["signature"]
    assert verify_message({**message, "signature": vector["signature"]}, VECTORS["public_key_b64"])


def test_keccak256_matches_ethereum_vector():
    from app.proof.hashing import keccak_hex

    assert keccak_hex(b"") == "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470"
    assert keccak_hex(b"abc") == "0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45"
