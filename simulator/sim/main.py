"""VoltProof fleet simulator sending Ed25519-signed telemetry readings."""

from __future__ import annotations

import math
import os
import random
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import requests
from dotenv import load_dotenv

try:
    from sim.edge_agent import EdgeAgent
except ImportError:
    try:
        from .edge_agent import EdgeAgent
    except ImportError:
        from edge_agent import EdgeAgent

_REPO_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(_REPO_ROOT / "backend" / ".env")
load_dotenv(_REPO_ROOT / ".env")

BASE_URL = "http://127.0.0.1:8000/v1"
READINGS_URL = "http://127.0.0.1:8000/v1/readings"
REGISTER_URL = f"{BASE_URL}/devices/register"
METER_URL = f"{BASE_URL}/grid/meter"
COMMANDS_URL = f"{BASE_URL}/commands/pending"
TICK_SECONDS = 5

ENROLLMENT_TOKEN = os.getenv("ENROLLMENT_TOKEN", "change-me-enroll-token")
SIM_TOKEN = os.getenv("SIM_TOKEN", "change-me-sim-token")
KEY_DIR = _REPO_ROOT / "sim_keys"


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
    """Instantiate the 10-device fleet with persisted Ed25519 keys."""
    fleet: list[tuple[EdgeAgent, DeviceProfile]] = []
    for profile in FLEET_PROFILES:
        agent = EdgeAgent(
            device_id=profile.device_id,
            device_type=profile.device_type,
            base_kw=profile.base_kw,
            flex_capacity_kw=profile.flex_capacity_kw,
            key_dir=KEY_DIR,
        )
        fleet.append((agent, profile))
    return fleet


def register_fleet(fleet: list[tuple[EdgeAgent, DeviceProfile]]) -> set[str]:
    """Register every fleet device with the backend before streaming readings."""
    registered: set[str] = set()
    for agent, profile in fleet:
        body = {
            "device_id": agent.device_id,
            "type": profile.device_type,
            "owner_id": "OWN-001",
            "rated_kw": round(profile.base_kw + profile.fluctuation_kw + 1.0, 1),
            "public_key": agent.public_key,
            "key_version": agent.key_version,
            "opt_in": True,
            "comfort_floor": {},
            "enrollment_token": ENROLLMENT_TOKEN,
        }
        try:
            resp = requests.post(REGISTER_URL, json=body, timeout=5)
            if 200 <= resp.status_code < 300:
                registered.add(agent.device_id)
            else:
                print(
                    f"[REG ERROR] {agent.device_id} "
                    f"(HTTP {resp.status_code}): {resp.text}"
                )
        except requests.exceptions.RequestException:
            return registered
    return registered


def run_simulator() -> None:
    """Register fleet, emit signed readings + feeder ticks, and ack dispatch commands."""
    fleet = create_fleet()
    print(f"VoltProof simulator started with {len(fleet)} devices. Target: {READINGS_URL}")

    registered: set[str] = set()
    active_reductions: dict[str, float] = {agent.device_id: 0.0 for agent, _ in fleet}
    tick = 0

    while True:
        if len(registered) < len(fleet):
            registered = register_fleet(fleet)
            if len(registered) < len(fleet):
                print("Backend offline or registration incomplete, retrying...")
                time.sleep(TICK_SECONDS)
                continue
            print(f"[REGISTERED] {len(registered)}/{len(fleet)} devices enrolled.")

        backend_offline = False
        fleet_total_kw = 0.0

        for agent, profile in fleet:
            delta = random.uniform(-profile.fluctuation_kw, profile.fluctuation_kw)
            reduction = active_reductions.get(agent.device_id, 0.0)
            kw = round(max(0.0, profile.base_kw + delta - reduction), 1)
            flex_kw = round(min(profile.flex_capacity_kw, kw), 1)
            fleet_total_kw += kw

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
                backend_offline = True
                break

        if not backend_offline:
            # Post feeder meter tick so orchestrator computes forecast and runs events
            now = datetime.now(timezone.utc)
            ts = now.strftime("%Y-%m-%dT%H:%M:%S.") + f"{now.microsecond // 1000:03d}Z"
            demand_kw = round(220.0 + fleet_total_kw, 2)
            clean_supply_kw = round(200.0 + 40.0 * math.sin(tick / 6.0), 2)
            try:
                requests.post(
                    METER_URL,
                    json={
                        "ts": ts,
                        "demand_kw": demand_kw,
                        "clean_supply_kw": clean_supply_kw,
                        "max_import_kw": 700.0,
                    },
                    headers={"X-Sim-Token": SIM_TOKEN},
                    timeout=5,
                )
            except requests.exceptions.RequestException:
                pass

            # Poll and acknowledge any pending dispatch commands
            for agent, _ in fleet:
                try:
                    cmd_resp = requests.get(
                        COMMANDS_URL,
                        params={"device_id": agent.device_id},
                        timeout=5,
                    )
                    if cmd_resp.status_code == 200:
                        for cmd in cmd_resp.json():
                            action = cmd.get("action")
                            target_kw = float(cmd.get("target_kw", 0.0))
                            applied_kw = 0.0 if action == "restore" else target_kw
                            active_reductions[agent.device_id] = applied_kw
                            ack_payload = agent.build_and_sign_ack(
                                command_id=cmd["command_id"],
                                accepted=True,
                                applied_kw=applied_kw,
                            )
                            requests.post(
                                f"{BASE_URL}/commands/{cmd['command_id']}/ack",
                                json=ack_payload,
                                timeout=5,
                            )
                            print(
                                f"[CMD ACK] {agent.device_id}: {action} {applied_kw:.2f} kW"
                            )
                except requests.exceptions.RequestException:
                    break

        tick += 1
        time.sleep(TICK_SECONDS)


if __name__ == "__main__":
    try:
        run_simulator()
    except KeyboardInterrupt:
        print("\nSimulator stopped.")
