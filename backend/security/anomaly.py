"""Anomaly detection rules for VPP flexibility reporting."""


def check_fake_flex(reported_total_flex_kw: float, actual_feeder_drop_kw: float) -> bool:
    """Return True if reported flexibility exceeds actual feeder drop by >15% tolerance."""
    return bool(float(reported_total_flex_kw) > float(actual_feeder_drop_kw) * 1.15)
