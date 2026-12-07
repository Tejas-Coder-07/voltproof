import json
import os
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from web3 import Web3
from web3.contract import Contract

_CLIENT_DIR = Path(__file__).resolve().parent
_ABI_DIR = _CLIENT_DIR / "abi"

# Load chain_client/.env first if present, then fall back to CWD/.env
load_dotenv(_CLIENT_DIR / ".env")
load_dotenv()


def _load_abi(contract_name: str) -> list[dict[str, Any]]:
    abi_path = _ABI_DIR / f"{contract_name}.json"
    if not abi_path.exists():
        raise FileNotFoundError(
            f"ABI file not found at {abi_path}. Run the Hardhat deployment script first."
        )
    with abi_path.open("r", encoding="utf-8") as f:
        data = json.load(f)
    if isinstance(data, dict) and "abi" in data:
        return data["abi"]
    if isinstance(data, list):
        return data
    raise ValueError(f"Invalid ABI format in {abi_path}")


def _get_env_config() -> tuple[str, str, str, str]:
    load_dotenv(_CLIENT_DIR / ".env")
    load_dotenv()

    rpc_url = os.getenv("CHAIN_RPC_URL", "http://127.0.0.1:8545")
    private_key = os.getenv("SUBMITTER_PRIVATE_KEY", "")
    registry_address = os.getenv("REGISTRY_ADDRESS", "")
    credit_address = os.getenv("CREDIT_ADDRESS", "")

    if not private_key:
        raise ValueError("SUBMITTER_PRIVATE_KEY is not set in environment or .env")
    if not registry_address:
        raise ValueError("REGISTRY_ADDRESS is not set in environment or .env")
    if not credit_address:
        raise ValueError("CREDIT_ADDRESS is not set in environment or .env")

    return rpc_url, private_key, registry_address, credit_address


def _get_web3(rpc_url: str) -> Web3:
    w3 = Web3(Web3.HTTPProvider(rpc_url))
    if not w3.is_connected():
        raise ConnectionError(f"Unable to connect to Ethereum RPC at {rpc_url}")
    return w3


def _get_registry_contract(w3: Web3, registry_address: str) -> Contract:
    abi = _load_abi("VoltProofRegistry")
    return w3.eth.contract(
        address=Web3.to_checksum_address(registry_address),
        abi=abi,
    )


def _get_credit_contract(w3: Web3, credit_address: str) -> Contract:
    abi = _load_abi("FlexCredit")
    return w3.eth.contract(
        address=Web3.to_checksum_address(credit_address),
        abi=abi,
    )


def _to_bytes32(value: str) -> bytes:
    return bytes(Web3.keccak(text=value))


def submit_proof(
    event_id: str,
    device_hash: str,
    proof_hash: str,
    flex_wh: int,
    readings_root: str,
) -> str:
    """Submit a VPP flexibility proof to VoltProofRegistry and return the tx hash."""
    rpc_url, private_key, registry_address, _ = _get_env_config()
    w3 = _get_web3(rpc_url)
    registry = _get_registry_contract(w3, registry_address)
    account = w3.eth.account.from_key(private_key)

    event_id_b32 = _to_bytes32(event_id)
    device_hash_b32 = _to_bytes32(device_hash)
    proof_hash_b32 = _to_bytes32(proof_hash)
    readings_root_b32 = _to_bytes32(readings_root)

    nonce = w3.eth.get_transaction_count(account.address, "pending")
    tx = registry.functions.submitProof(
        event_id_b32,
        device_hash_b32,
        proof_hash_b32,
        int(flex_wh),
        readings_root_b32,
    ).build_transaction(
        {
            "from": account.address,
            "nonce": nonce,
            "chainId": w3.eth.chain_id,
        }
    )

    signed_tx = w3.eth.account.sign_transaction(tx, private_key=private_key)
    raw_tx = getattr(signed_tx, "raw_transaction", None) or signed_tx.rawTransaction
    tx_hash = w3.eth.send_raw_transaction(raw_tx)

    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    if receipt["status"] != 1:
        raise RuntimeError(f"Transaction reverted: {tx_hash.hex()}")

    hex_hash = tx_hash.hex()
    return hex_hash if hex_hash.startswith("0x") else f"0x{hex_hash}"


def get_credit_balance(owner_address: str) -> float:
    """Return the FlexCredit balance for owner_address in kWh (float)."""
    load_dotenv(_CLIENT_DIR / ".env")
    load_dotenv()

    rpc_url = os.getenv("CHAIN_RPC_URL", "http://127.0.0.1:8545")
    credit_address = os.getenv("CREDIT_ADDRESS", "")
    if not credit_address:
        raise ValueError("CREDIT_ADDRESS is not set in environment or .env")

    w3 = _get_web3(rpc_url)
    credit = _get_credit_contract(w3, credit_address)

    checksum_owner = Web3.to_checksum_address(owner_address)
    raw_balance = credit.functions.balanceOf(checksum_owner).call()
    decimals = credit.functions.decimals().call()
    return float(raw_balance) / (10**decimals)
