namespace AgroSense.Application.DTOs;

// Outbound shape for POST /api/predict/compare.
// ASP.NET serialises PascalCase properties to camelCase JSON by default,
// so the frontend reads randomForest / mlp / agreement.
public class ModelPredictionDto
{
    public string Model { get; set; } = "";
    public string WaterStressRisk { get; set; } = "";
    public string IrrigationRecommendation { get; set; } = "";
    public float Confidence { get; set; }
    public string Explanation { get; set; } = "";
}

public class ComparePredictionResponseDto
{
    public ModelPredictionDto RandomForest { get; set; } = new();
    public ModelPredictionDto Mlp { get; set; } = new();
    public bool Agreement { get; set; }
    public DateTime Timestamp { get; set; }
}
