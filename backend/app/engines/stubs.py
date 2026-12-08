import hashlib
from typing import Any, Callable

from ..config import Settings

DISRUPTION = {"plug": 1.0, "ev": 1.5, "inverter": 2.0, "ac": 3.0}


def make_stub_forecast(settings: Settings) -> Callable[[list[dict[str, Any]]], dict[str, Any]]:
    def forecast(history: list[dict[str, Any]]) -> dict[str, Any]:
        if len(history) < settings.min_history:
            return {"status": "insufficient_history", "points": []}
        recent = [float(row["gap_kw"]) for row in history[-3:]]
        level = sum(recent) / len(recent)
        return {
            "status": "ok",
            "points": [{"horizon_min": h, "predicted_gap_kw": round(level, 3)} for h in (15, 30, 45, 60)],
        }

    return forecast


def stub_optimize(target_reduction_kw: float, devices: list[dict[str, Any]]) -> list[dict[str, Any]]:
    def cost(device: dict[str, Any]) -> tuple[float, str]:
        hours = device.get("hours_since_last_flex")
        recency = 1.0 if hours is None else 1.0 + 1.0 / (float(hours) + 1.0)
        return (DISRUPTION.get(device["type"], 2.0) * recency, device["device_id"])

    remaining = float(target_reduction_kw)
    plan: list[dict[str, Any]] = []
    for device in sorted(devices, key=cost):
        if remaining <= 1e-9:
            break
        amount = min(float(device["flex_capacity_kw"]), remaining)
        if amount > 1e-6:
            plan.append({"device_id": device["device_id"], "action": "reduce", "target_kw": round(amount, 3)})
            remaining -= amount
    return plan


def make_stub_blast_cap(settings: Settings) -> Callable[..., list[dict[str, Any]]]:
    def blast_cap(commands: list[dict[str, Any]], feeder_max_kw: float = 700.0) -> list[dict[str, Any]]:
        cap = feeder_max_kw * settings.blast_cap_pct / 100.0
        kept: list[dict[str, Any]] = []
        used = 0.0
        for command in commands:
            room = cap - used
            if room <= 1e-9:
                break
            amount = min(float(command["target_kw"]), room)
            kept.append({**command, "target_kw": round(amount, 3)})
            used += amount
        return kept

    return blast_cap


def make_stub_check_fake_flex(settings: Settings) -> Callable[[float, float], bool]:
    def check(reported_flex: float, actual_drop: float) -> bool:
        return reported_flex > actual_drop * (1.0 + settings.flex_tolerance_pct / 100.0) + 1e-9

    return check


def stub_submit_proof(
    event_id: str, device_hash: str, proof_hash: str, flex_wh: int, readings_root: str
) -> str:
    digest = hashlib.sha256(
        f"{event_id}|{device_hash}|{proof_hash}|{flex_wh}|{readings_root}".encode()
    ).hexdigest()
    return "0xSTUB" + digest[:58]
