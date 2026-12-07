"""Cost-minimizing VPP device dispatch optimizer."""

from scipy.optimize import linprog


def optimize_dispatch(target_reduction_kw: float, devices: list[dict]) -> list[dict]:
    """Select and size device reductions to meet target_reduction_kw at minimum cost.

    Ignores devices with trust_score < 0.6.
    """
    target = float(target_reduction_kw)
    if target <= 0.0:
        return []

    eligible = [
        d
        for d in devices
        if float(d.get("trust_score", 0.0)) >= 0.6 and float(d.get("max_flex_kw", 0.0)) > 0.0
    ]
    if not eligible:
        return []

    total_available = sum(float(d["max_flex_kw"]) for d in eligible)
    if total_available <= target + 1e-9:
        return [
            {
                "device_id": str(d["device_id"]),
                "action": "reduce",
                "target_kw": round(float(d["max_flex_kw"]), 4),
            }
            for d in eligible
        ]

    costs = [float(d.get("cost", 0.0)) for d in eligible]
    bounds = [(0.0, float(d["max_flex_kw"])) for d in eligible]
    a_ub = [[-1.0] * len(eligible)]
    b_ub = [-target]

    result = linprog(c=costs, A_ub=a_ub, b_ub=b_ub, bounds=bounds, method="highs")

    if result.success and result.x is not None:
        allocations = result.x
    else:
        # Fallback greedy selection sorted by ascending cost
        sorted_indices = sorted(range(len(eligible)), key=lambda i: costs[i])
        allocations = [0.0] * len(eligible)
        remaining = target
        for idx in sorted_indices:
            if remaining <= 1e-9:
                break
            take = min(float(eligible[idx]["max_flex_kw"]), remaining)
            allocations[idx] = take
            remaining -= take

    commands: list[dict] = []
    for device, alloc in zip(eligible, allocations):
        kw = float(alloc)
        if kw > 1e-6:
            commands.append(
                {
                    "device_id": str(device["device_id"]),
                    "action": "reduce",
                    "target_kw": round(kw, 4),
                }
            )

    return commands
