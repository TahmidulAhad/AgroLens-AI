import unittest

from app.irrigation import calculate_irrigation_need_mm
from training.generate_irrigation_dataset import generate_dataset


class IrrigationEstimateTests(unittest.TestCase):
    def test_no_irrigation_is_needed_at_or_above_target_moisture(self):
        self.assertEqual(calculate_irrigation_need_mm(35, 40, 20), 0)
        self.assertEqual(calculate_irrigation_need_mm(60, 25, 50), 0)

    def test_deficit_and_weather_adjustment_are_included_and_capped(self):
        self.assertEqual(calculate_irrigation_need_mm(25, 30, 50), 20.15)
        self.assertEqual(calculate_irrigation_need_mm(5, 45, 20), 40)

    def test_generated_dataset_is_reproducible_and_within_expected_bounds(self):
        first = generate_dataset(100, seed=7)
        second = generate_dataset(100, seed=7)
        self.assertTrue(first.equals(second))
        self.assertEqual(len(first), 100)
        self.assertGreaterEqual(first["irrigation_need_mm"].min(), 0)
        self.assertLessEqual(first["irrigation_need_mm"].max(), 40)


if __name__ == "__main__":
    unittest.main()
