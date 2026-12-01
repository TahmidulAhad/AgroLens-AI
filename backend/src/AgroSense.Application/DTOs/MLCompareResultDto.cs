namespace AgroSense.Application.DTOs;

// Mirrors the FastAPI POST /predict/compare JSON (snake_case field names,
// same convention as MLPredictionResultDto — the ML service returns
// snake_case, so these property names match it exactly).
public class MLModelPredictionDto
{
    public string model { get; set; } = "";
    public string water_stress_risk { get; set; } = "";
    public string irrigation_recommendation { get; set; } = "";
    public float confidence { get; set; }
    public string explanation { get; set; } = "";
}

public class MLCompareResultDto
{
    public MLModelPredictionDto random_forest { get; set; } = new();
    public MLModelPredictionDto mlp { get; set; } = new();
    public bool agreement { get; set; }
    public string source { get; set; } = "";
}
