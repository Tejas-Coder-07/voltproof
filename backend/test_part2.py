import os
import sys

# Add the root directory to sys.path so imports work perfectly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.forecast.predict import get_forecast
from backend.security.anomaly import check_fake_flex
from backend.security.blast_limiter import apply_blast_cap
from backend.optimizer.solve import optimize_dispatch

print("? Successfully imported all modules!")

# 1. Test Forecast
print("\nTesting ML Forecast...")
# Dummy history data
dummy_history = [{"gap": 50.0, "solar": 100, "wind": 20, "base_load": 200}] * 20
forecast = get_forecast(dummy_history)
print(f"Forecast output: {forecast}")

# 2. Test Anomaly
print("\nTesting Security - Fake Flex...")
attack_detected = check_fake_flex(reported_total_flex_kw=100.0, actual_feeder_drop_kw=20.0)
print(f"Fake flex detected (should be True): {attack_detected}")

# 3. Test Blast Limiter
print("\nTesting Security - Blast Limiter...")
dummy_commands = [{"device_id": "EV-1", "target_kw": 50.0}, {"device_id": "EV-2", "target_kw": 50.0}]
trimmed = apply_blast_cap(dummy_commands, feeder_max_kw=100.0)
print(f"Blast limiter trimmed commands: {trimmed}")

# 4. Test Optimizer
print("\nTesting Optimizer...")
dummy_devices = [
    {"device_id": "EV-1", "max_flex_kw": 5.0, "trust_score": 0.9, "cost": 1.0},
    {"device_id": "AC-1", "max_flex_kw": 2.0, "trust_score": 0.8, "cost": 2.0},
    {"device_id": "EV-2", "max_flex_kw": 5.0, "trust_score": 0.4, "cost": 1.0} # Should be ignored
]
plan = optimize_dispatch(target_reduction_kw=6.0, devices=dummy_devices)
print(f"Optimizer selected devices: {plan}")
