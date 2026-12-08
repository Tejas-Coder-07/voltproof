"""VoltProof fleet simulator sending Ed25519-signed telemetry readings."""

from __future__ import annotations

import random
import time
from dataclasses import dataclass
from typing import Any

import requests

try:
    from sim.edge_agent import EdgeAgent
except ImportError:
    try:
        from .edge_agent import EdgeAgent
    except ImportError:
        from edge_agent import EdgeAgent

READINGS_URL = "http://127.0.0.1:8000/v1/readings"
TICK_SECONDS = 5


@dataclass(frozen=True)
class DeviceProfile:
    device_id: str
    device_type: str
    base_kw: float
    flex_capacity_kw: float
    fluctuation_kw: float
    initial_state: dict[str, Any]


FLEET_PROFILES: list[DeviceProfile] = [
    DeviceProfile("EV-001", "ev", 7.2, 3.5, 0.5, {"soc": 0.65}),
    DeviceProfile("EV-002", "ev", 6.8, 3.2, 0.5, {"soc": 0.54}),
    DeviceProfile("EV-003", "ev", 7.4, 3.6, 0.5, {"soc": 0.72}),
    DeviceProfile("EV-004", "ev", 7.0, 3.4, 0.5, {"soc": 0.48}),
    DeviceProfile("EV-005", "ev", 6.6, 3.0, 0.5, {"soc": 0.81}),
    DeviceProfile("EV-006", "ev", 7.1, 3.5, 0.5, {"soc": 0.60}),
    DeviceProfile("AC-001", "ac", 2.0, 1.0, 0.3, {"temp_c": 23.5}),
    DeviceProfile("AC-002", "ac", 1.8, 0.9, 0.3, {"temp_c": 24.0}),
    DeviceProfile("AC-003", "ac", 2.3, 1.2, 0.3, {"temp_c": 22.8}),
    DeviceProfile("AC-004", "ac", 1.9, 1.0, 0.3, {"temp_c": 23.2}),
]


def create_fleet() -> list[tuple[EdgeAgent, DeviceProfile]]:
    """Instantiate the 10-device fleet with in-memory Ed25519 keys."""
    fleet: list[tuple[EdgeAgent, DeviceProfile]] = []
    for profile in FLEET_PROFILES:
        agent = EdgeAgent(
            device_id=profile.device_id,
            device_type=profile.device_type,
            base_kw=profile.base_kw,
            flex_capacity_kw=profile.flex_capacity_kw,
        )
        fleet.append((agent, profile))
    return fleet


def run_simulator() -> None:
    """Continuously emit signed readings for all fleet devices every 5 seconds."""
    fleet = create_fleet()
    print(f"VoltProof simulator started with {len(fleet)} devices. Target: {READINGS_URL}")

    while True:
        for agent, profile in fleet:
            delta = random.uniform(-profile.fluctuation_kw, profile.fluctuation_kw)
            kw = round(max(0.0, profile.base_kw + delta), 1)
            flex_kw = round(min(profile.flex_capacity_kw, kw), 1)
            payload = agent.build_and_sign_reading(
                kw=kw,
                flex_capacity_kw=flex_kw,
                state=profile.initial_state,
            )

            try:
                response = requests.post(READINGS_URL, json=payload, timeout=5)
                if 200 <= response.status_code < 300:
                    print(f"[SENT] Reading for {agent.device_id}: {kw:.1f} kW")
                else:
                    print(
                        f"[REJECTED] Reading for {agent.device_id} "
                        f"(HTTP {response.status_code}): {response.text}"
                    )
            except requests.exceptions.RequestException:
                print("Backend offline, retrying...")
                break

        time.sleep(TICK_SECONDS)


if __name__ == "__main__":
    try:
        run_simulator()
    except KeyboardInterrupt:
        print("\nSimulator stopped.")
