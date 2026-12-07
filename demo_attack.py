from backend.security.anomaly import check_fake_flex
from backend.security.blast_limiter import apply_blast_cap

print("=== VOLTPROOF SECURITY DEMO ===")

print("\n1. Simulating Fake Flex Attack...")
reported = 100.0 # Device claims it saved 100kW
actual = 20.0    # Feeder meter shows it only saved 20kW
is_attack = check_fake_flex(reported, actual)
if is_attack:
    print("[ALERT] Fake Flex Detected! Proof withheld, no credits minted.")
else:
    print("[OK] System Normal.")

print("\n2. Simulating Botnet Burst Attack...")
malicious_commands = [
    {"device_id": "EV-1", "target_kw": 50.0},
    {"device_id": "EV-2", "target_kw": 50.0},
    {"device_id": "EV-3", "target_kw": 50.0}
]
print("Attacker tries to switch off 150kW at once.")
safe_commands = apply_blast_cap(malicious_commands, feeder_max_kw=700.0)
total_safe = sum(c['target_kw'] for c in safe_commands)
print(f"[SHIELD] Blast Limiter engaged! Trimmed plan to: {total_safe}kW max.")
