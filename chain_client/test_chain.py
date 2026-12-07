import os
from dotenv import load_dotenv
from client import submit_proof, get_credit_balance

load_dotenv()

# We simulate Member 2 calling your code with these 5 variables
test_event_id = "EVT-2026-0001"
test_device_hash = "device_hash_123"
test_proof_hash = "proof_hash_abc"
test_flex_wh = 15000  # 15 kWh
test_readings_root = "readings_root_xyz"

# The deployer address (Account #0)
owner_address = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"

print("Submitting proof to blockchain...")
tx_hash = submit_proof(test_event_id, test_device_hash, test_proof_hash, test_flex_wh, test_readings_root)
print(f"SUCCESS! Transaction Hash: {tx_hash}")

print("Checking credits...")
balance = get_credit_balance(owner_address)
print(f"SUCCESS! Owner Credit Balance: {balance} kWh")
