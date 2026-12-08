"""Inference helper for 15-minute ahead VPP gap forecasting."""

import threading
from pathlib import Path
from typing import Any

import lightgbm as lgb
import pandas as pd

from .train import FEATURE_COLUMNS, MODEL_PATH, train_model

_BOOSTER: lgb.Booster | None = None
_MODEL_LOCK = threading.Lock()


def _get_model() -> lgb.Booster:
    global _BOOSTER
    if _BOOSTER is None:
        with _MODEL_LOCK:
            if _BOOSTER is None:
                model_path = Path(MODEL_PATH)
                if not model_path.exists():
                    train_model(model_path)
                # Normalize CRLF -> LF so Git autocrlf on Windows never breaks LightGBM's parser
                model_text = model_path.read_text(encoding="utf-8").replace("\r\n", "\n")
                _BOOSTER = lgb.Booster(model_str=model_text)
    return _BOOSTER


def _extract_value(row: dict[str, Any], keys: tuple[str, ...], default: float | None = None) -> float | None:
    for key in keys:
        if key in row and row[key] is not None:
            return float(row[key])
    return default


def _normalize_row(row: dict[str, Any]) -> dict[str, float]:
    solar = _extract_value(row, ("solar", "solar_kw"), 0.0)
    wind = _extract_value(row, ("wind", "wind_kw"), 0.0)
    gap = _extract_value(row, ("gap", "gap_kw"), None)
    base_load = _extract_value(row, ("base_load", "base_load_kw"), None)

    if base_load is None:
        base_load = (gap if gap is not None else 0.0) + solar + wind
    if gap is None:
        gap = base_load - (solar + wind)

    return {
        "solar": float(solar),
        "wind": float(wind),
        "base_load": float(base_load),
        "gap": float(gap),
    }


def get_forecast(recent_history: list[dict]) -> dict:
    """Predict the grid gap 15 minutes ahead from recent telemetry history."""
    if not recent_history:
        raise ValueError("recent_history must contain at least one observation")

    normalized = [_normalize_row(item) for item in recent_history]

    # Ensure at least 16 observations so t-1, t-5, and t-15 lags are always available
    if len(normalized) < 16:
        pad_count = 16 - len(normalized)
        normalized = [normalized[0]] * pad_count + normalized

    current = normalized[-1]
    lag_1 = normalized[-2]
    lag_5 = normalized[-6]
    lag_15 = normalized[-16]

    features = pd.DataFrame(
        [
            {
                "solar": current["solar"],
                "wind": current["wind"],
                "base_load": current["base_load"],
                "gap": current["gap"],
                "gap_lag_1": lag_1["gap"],
                "gap_lag_5": lag_5["gap"],
                "gap_lag_15": lag_15["gap"],
                "solar_lag_1": lag_1["solar"],
                "wind_lag_1": lag_1["wind"],
                "base_load_lag_1": lag_1["base_load"],
            }
        ],
        columns=FEATURE_COLUMNS,
    )

    booster = _get_model()
    prediction = float(booster.predict(features)[0])

    return {
        "points": [
            {
                "horizon_min": 15,
                "predicted_gap_kw": round(prediction, 4),
            }
        ]
    }
