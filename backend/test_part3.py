"""Verification script for Part 3: Proof Builder module."""

import json

from backend.proof.flex import calculate_flex
from backend.proof.hashing import build_proof


def main() -> None:
    event_id = "EVT-001"
    device_id = "EV-001"
    baseline_kwh = 20.0
    actual_kwh = 5.0
    window_start = "2026-12-07T18:00:00Z"
    window_end = "2026-12-07T18:15:00Z"

    # Verify negative flex clamping edge case
    assert calculate_flex(10.0, 15.0) == 0.0

    proof = build_proof(
        event_id=event_id,
        device_id=device_id,
        baseline_kwh=baseline_kwh,
        actual_kwh=actual_kwh,
        window_start=window_start,
        window_end=window_end,
    )

    print("Generated Proof:")
    print(json.dumps(proof, indent=2))

    assert proof["payload"]["flex_kwh"] == 15.0, f"Expected 15.0, got {proof['payload']['flex_kwh']}"
    assert proof["flex_wh"] == 15000, f"Expected 15000, got {proof['flex_wh']}"

    print("\nMember 2 submit_proof() call:")
    print(
        f'submit_proof(\n'
        f'    event_id={proof["payload"]["event_id"]!r},\n'
        f'    device_hash={proof["device_hash"]!r},\n'
        f'    proof_hash={proof["proof_hash"]!r},\n'
        f'    flex_wh={proof["flex_wh"]!r},\n'
        f'    readings_root={proof["proof_hash"]!r},\n'
        f')'
    )


if __name__ == "__main__":
    main()
