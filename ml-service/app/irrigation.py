def calculate_irrigation_need_mm(
    soil_moisture: float,
    temperature: float,
    humidity: float,
) -> float:
    """Create a transparent synthetic target for the irrigation prototype."""
    if soil_moisture >= 35:
        return 0.0

    soil_deficit_mm = (35 - soil_moisture) * 2
    atmospheric_adjustment_mm = max(0, temperature - 20) * 0.03 * (1 - humidity / 100)
    return round(min(40, soil_deficit_mm + atmospheric_adjustment_mm), 2)
