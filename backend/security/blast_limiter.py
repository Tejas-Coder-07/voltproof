"""Blast radius cap enforcement for VPP dispatch commands."""


def apply_blast_cap(commands: list[dict], feeder_max_kw: float) -> list[dict]:
    """Trim dispatch commands so total target_kw does not exceed 20% of feeder_max_kw."""
    cap_kw = max(0.0, float(feeder_max_kw) * 0.20)
    if cap_kw <= 0.0:
        return []

    trimmed: list[dict] = []
    running_total = 0.0

    for cmd in commands:
        target_kw = max(0.0, float(cmd.get("target_kw", 0.0)))
        if target_kw <= 0.0:
            continue

        remaining = cap_kw - running_total
        if remaining <= 1e-9:
            break

        if target_kw <= remaining + 1e-9:
            trimmed.append({**cmd, "target_kw": round(target_kw, 4)})
            running_total += target_kw
        else:
            trimmed.append({**cmd, "target_kw": round(remaining, 4)})
            running_total += remaining
            break

    return trimmed
