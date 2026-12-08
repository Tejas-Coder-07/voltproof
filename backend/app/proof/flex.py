from dataclasses import dataclass
from datetime import datetime
from typing import Sequence

from ..timeutil import as_utc


@dataclass
class Sample:
    ts: datetime
    kw: float


def integrate_kwh(samples: Sequence[Sample]) -> tuple[float, float]:
    ordered = sorted(samples, key=lambda s: as_utc(s.ts))
    total_h = 0.0
    kwh = 0.0
    for a, b in zip(ordered, ordered[1:]):
        hours = (as_utc(b.ts) - as_utc(a.ts)).total_seconds() / 3600.0
        if hours <= 0:
            continue
        kwh += (a.kw + b.kw) / 2.0 * hours
        total_h += hours
    return kwh, total_h


def mean_kw(samples: Sequence[Sample]) -> float:
    kwh, hours = integrate_kwh(samples)
    if hours <= 0:
        return 0.0
    return kwh / hours
