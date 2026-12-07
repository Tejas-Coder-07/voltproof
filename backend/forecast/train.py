"""Train a LightGBM regressor on 60 days of synthetic VPP telemetry to predict gap 15 min ahead."""

from pathlib import Path
import lightgbm as lgb
import numpy as np
import pandas as pd

MODEL_PATH = Path(__file__).resolve().parent / "model.txt"

FEATURE_COLUMNS = [
    "solar",
    "wind",
    "base_load",
    "gap",
    "gap_lag_1",
    "gap_lag_5",
    "gap_lag_15",
    "solar_lag_1",
    "wind_lag_1",
    "base_load_lag_1",
]


def generate_synthetic_data(days: int = 60, seed: int = 42) -> pd.DataFrame:
    """Generate 60 days of synthetic hourly data and interpolate to 1-minute intervals."""
    rng = np.random.default_rng(seed)
    hours = days * 24
    hourly_t = np.arange(hours, dtype=float)
    hour_of_day = hourly_t % 24.0

    # Synthetic hourly generation and load curves (in kW)
    solar_hourly = np.maximum(
        0.0,
        60.0 * np.sin(np.pi * (hour_of_day - 6.0) / 12.0) ** 2
        * ((hour_of_day >= 6.0) & (hour_of_day <= 18.0))
        + rng.normal(0.0, 2.5, size=hours),
    )
    wind_hourly = np.clip(
        25.0 + 10.0 * np.sin(2.0 * np.pi * hourly_t / 36.0) + rng.normal(0.0, 3.0, size=hours),
        2.0,
        55.0,
    )
    base_load_hourly = (
        85.0
        + 25.0 * np.exp(-0.5 * ((hour_of_day - 19.0) / 2.5) ** 2)
        + 15.0 * np.exp(-0.5 * ((hour_of_day - 8.5) / 2.0) ** 2)
        + rng.normal(0.0, 2.5, size=hours)
    )
    gap_hourly = base_load_hourly - (solar_hourly + wind_hourly)

    hourly_index = pd.date_range("2026-01-01", periods=hours, freq="1h")
    hourly_df = pd.DataFrame(
        {
            "solar": solar_hourly,
            "wind": wind_hourly,
            "base_load": base_load_hourly,
            "gap": gap_hourly,
        },
        index=hourly_index,
    )

    # Upsample to 1-minute resolution so t-1, t-5, t-15 lags align with 15-min ahead target
    minute_df = hourly_df.resample("1min").interpolate(method="linear")
    n_mins = len(minute_df)
    minute_df["solar"] = np.maximum(0.0, minute_df["solar"] + rng.normal(0.0, 0.4, size=n_mins))
    minute_df["wind"] = np.maximum(0.0, minute_df["wind"] + rng.normal(0.0, 0.5, size=n_mins))
    minute_df["base_load"] = np.maximum(0.0, minute_df["base_load"] + rng.normal(0.0, 0.5, size=n_mins))
    minute_df["gap"] = minute_df["base_load"] - (minute_df["solar"] + minute_df["wind"])

    return minute_df.reset_index(drop=True)


def build_supervised_dataset(df: pd.DataFrame, horizon_steps: int = 15) -> tuple[pd.DataFrame, pd.Series]:
    """Create lag features (t-1, t-5, t-15) and 15-minute ahead gap target."""
    data = df.copy()
    data["gap_lag_1"] = data["gap"].shift(1)
    data["gap_lag_5"] = data["gap"].shift(5)
    data["gap_lag_15"] = data["gap"].shift(15)
    data["solar_lag_1"] = data["solar"].shift(1)
    data["wind_lag_1"] = data["wind"].shift(1)
    data["base_load_lag_1"] = data["base_load"].shift(1)
    data["target_gap_15m"] = data["gap"].shift(-horizon_steps)

    data = data.dropna().reset_index(drop=True)
    return data[FEATURE_COLUMNS], data["target_gap_15m"]


def train_model(model_path: Path = MODEL_PATH) -> Path:
    """Train LightGBM regressor and save to model_path."""
    df = generate_synthetic_data(days=60, seed=42)
    x_all, y_all = build_supervised_dataset(df, horizon_steps=15)

    split_idx = int(len(x_all) * 0.85)
    x_train, x_val = x_all.iloc[:split_idx], x_all.iloc[split_idx:]
    y_train, y_val = y_all.iloc[:split_idx], y_all.iloc[split_idx:]

    train_set = lgb.Dataset(x_train, label=y_train)
    val_set = lgb.Dataset(x_val, label=y_val, reference=train_set)

    params = {
        "objective": "regression",
        "metric": "rmse",
        "learning_rate": 0.05,
        "num_leaves": 31,
        "feature_fraction": 0.9,
        "verbose": -1,
        "seed": 42,
    }

    booster = lgb.train(
        params,
        train_set,
        num_boost_round=200,
        valid_sets=[val_set],
        callbacks=[lgb.early_stopping(stopping_rounds=20, verbose=False)],
    )

    model_path.parent.mkdir(parents=True, exist_ok=True)
    booster.save_model(str(model_path))
    return model_path


if __name__ == "__main__":
    saved_path = train_model()
    print(f"Saved LightGBM forecast model to: {saved_path}")
