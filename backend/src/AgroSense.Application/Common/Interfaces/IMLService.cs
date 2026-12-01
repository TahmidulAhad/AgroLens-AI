using AgroSense.Application.DTOs;

namespace AgroSense.Application.Common.Interfaces;

public interface IMLService
{
    Task<MLPredictionResultDto?> PredictAsync(
        float soilMoisture,
        float temperature,
        float humidity,
        string source,
        float? areaM2 = null,
        CancellationToken cancellationToken = default);
    Task<MLCompareResultDto?> PredictCompareAsync(float soilMoisture, float temperature, float humidity, string source, CancellationToken cancellationToken = default);
}
