"""Quick verification script simulating Member 2 calling chain_client.client."""

import os
import uuid
from eth_account import Account
from dotenv import load_dotenv

from chain_client.client import get_credit_balance, submit_proof


def main() -> None:
    load_dotenv("chain_client/.env")
    load_dotenv()

    private_key = os.getenv("SUBMITTER_PRIVATE_KEY")
    if not private_key:
        raise RuntimeError("SUBMITTER_PRIVATE_KEY must be set in chain_client/.env or environment.")

    submitter_address = Account.from_key(private_key).address
    print(f"Submitter address: {submitter_address}")

    balance_before = get_credit_balance(submitter_address)
    print(f"FlexCredit balance before: {balance_before:.3f} kWh")

    unique_event = f"vpp-event-{uuid.uuid4().hex[:8]}"
    tx_hash = submit_proof(
        event_id=unique_event,
        device_hash="der-battery-001",
        proof_hash="zk-or-sig-proof-hash-001",
        flex_wh=2500,  # 2.500 kWh
        readings_root="readings-payload-hash-001",
    )
    print(f"Proof submitted! Tx hash: {tx_hash}")

    balance_after = get_credit_balance(submitter_address)
    print(f"FlexCredit balance after:  {balance_after:.3f} kWh")

    delta = balance_after - balance_before
    assert abs(delta - 2.5) < 1e-6, f"Expected +2.500 kWh, got {delta}"
    print("SUCCESS: Balance increased by 2.500 kWh (2500 Wh).")


if __name__ == "__main__":
    main()
