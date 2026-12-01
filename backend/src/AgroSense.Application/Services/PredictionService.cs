using Microsoft.EntityFrameworkCore;
using AgroSense.Application.Common.Interfaces;
using AgroSense.Application.DTOs;
using AgroSense.Application.Interfaces;
using AgroSense.Domain.Entities;

namespace AgroSense.Application.Services;

public class PredictionService : IPredictionService
{
    private readonly IAppDbContext _db;
    private readonly IMLService _mlService;

    public PredictionService(IAppDbContext db, IMLService mlService)
    {
        _db = db;
        _mlService = mlService;
    }

    public async Task<PredictionResponseDto?> PredictAsync(PredictRequestDto dto, CancellationToken cancellationToken = default)
    {
        var mlResult = await _mlService.PredictAsync(
            dto.SoilMoisture, dto.Temperature, dto.Humidity, dto.Source, dto.AreaM2, cancellationToken);
        if (mlResult == null)
            return null;

        var prediction = new Prediction
        {
            SoilMoisture = dto.SoilMoisture,
            Temperature = dto.Temperature,
            Humidity = dto.Humidity,
            WaterStressRisk = mlResult.water_stress_risk,
            IrrigationRecommendation = mlResult.irrigation_recommendation,
            Confidence = mlResult.confidence,
            Explanation = mlResult.explanation,
            Source = dto.Source,
            Timestamp = DateTime.UtcNow
        };

        _db.Predictions.Add(prediction);
        await _db.SaveChangesAsync(cancellationToken);

        return new PredictionResponseDto
        {
            WaterStressRisk = prediction.WaterStressRisk,
            IrrigationRecommendation = prediction.IrrigationRecommendation,
            Confidence = prediction.Confidence,
            Explanation = prediction.Explanation,
            IrrigationNeedMm = mlResult.irrigation_need_mm,
            IrrigationVolumeLiters = mlResult.irrigation_volume_liters,
            Timestamp = prediction.Timestamp
        };
    }

    // Live ML-vs-DL comparison. Deliberately NOT saved to the database:
    // a comparison is a demo/analysis call, not a prediction record.
    public async Task<ComparePredictionResponseDto?> PredictCompareAsync(PredictRequestDto dto, CancellationToken cancellationToken = default)
    {
        var mlResult = await _mlService.PredictCompareAsync(dto.SoilMoisture, dto.Temperature, dto.Humidity, dto.Source, cancellationToken);
        if (mlResult == null)
            return null;

        static ModelPredictionDto Map(MLModelPredictionDto m) => new()
        {
            Model = m.model,
            WaterStressRisk = m.water_stress_risk,
            IrrigationRecommendation = m.irrigation_recommendation,
            Confidence = m.confidence,
            Explanation = m.explanation
        };

        return new ComparePredictionResponseDto
        {
            RandomForest = Map(mlResult.random_forest),
            Mlp = Map(mlResult.mlp),
            Agreement = mlResult.agreement,
            Timestamp = DateTime.UtcNow
        };
    }

    public async Task<IEnumerable<Prediction>> GetHistoryAsync(int page = 1, int pageSize = 20, CancellationToken cancellationToken = default)
    {
        return await _db.Predictions
            .OrderByDescending(p => p.Timestamp)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);
    }
}
