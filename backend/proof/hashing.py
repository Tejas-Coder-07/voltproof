"""Cryptographic proof payload builder matching Ethereum Keccak-256 hashing."""

import json

from web3 import Web3

from .flex import calculate_flex


def build_proof(
    event_id: str,
    device_id: str,
    baseline_kwh: float,
    actual_kwh: float,
    window_start: str,
    window_end: str,
) -> dict:
    """Build deterministic proof payload and Keccak-256 hashes for on-chain submission."""
    flex_kwh = calculate_flex(baseline_kwh, actual_kwh)

    payload = {
        "event_id": event_id,
        "device_id": device_id,
        "baseline_kwh": baseline_kwh,
        "actual_kwh": actual_kwh,
        "flex_kwh": flex_kwh,
        "window_start": window_start,
        "window_end": window_end,
    }

    json_string = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    proof_hash = Web3.keccak(text=json_string).hex()
    device_hash = Web3.keccak(text=device_id).hex()
    flex_wh = int(round(flex_kwh * 1000))

    return {
        "payload": payload,
        "proof_hash": proof_hash,
        "device_hash": device_hash,
        "flex_wh": flex_wh,
    }
