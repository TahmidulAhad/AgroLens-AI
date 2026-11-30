"""Generate synthetic targets for the irrigation-depth regression prototype."""

import os
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.irrigation import calculate_irrigation_need_mm


def generate_dataset(n_samples: int = 10000, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    soil_moisture = rng.uniform(5, 95, n_samples).round(2)
    temperature = rng.uniform(15, 45, n_samples).round(2)
    humidity = rng.uniform(20, 95, n_samples).round(2)

    irrigation_need_mm = [
        calculate_irrigation_need_mm(float(sm), float(temp), float(hum))
        for sm, temp, hum in zip(soil_moisture, temperature, humidity)
    ]

    return pd.DataFrame({
        "soil_moisture": soil_moisture,
        "temperature": temperature,
        "humidity": humidity,
        "irrigation_need_mm": irrigation_need_mm,
    })


if __name__ == "__main__":
    dataset = generate_dataset()
    output_path = os.path.join(os.path.dirname(__file__), "data", "irrigation_dataset.csv")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    dataset.to_csv(output_path, index=False)
    print(f"Generated {len(dataset)} synthetic irrigation samples: {output_path}")
