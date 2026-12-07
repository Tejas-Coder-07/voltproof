"""Flexibility calculation helper for VoltProof events."""


def calculate_flex(baseline_kwh: float, actual_kwh: float) -> float:
    """Compute delivered flexibility in kWh, clamped at 0.0 if negative."""
    flex = float(baseline_kwh) - float(actual_kwh)
    if flex < 0.0:
        return 0.0
    return flex
