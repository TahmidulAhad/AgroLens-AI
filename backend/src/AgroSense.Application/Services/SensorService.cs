using Microsoft.EntityFrameworkCore;
using AgroSense.Application.Common.Interfaces;
using AgroSense.Application.DTOs;
using AgroSense.Application.Interfaces;
using AgroSense.Domain.Entities;

namespace AgroSense.Application.Services;

public class SensorService : ISensorService
{
    private readonly IAppDbContext _db;
    private readonly IMLService _mlService;

    // ── Virtual (simulated) demo sensor ──────────────────────────────────
    // Server-side random-walk simulation. Lives ONLY in memory: virtual
    // readings are NEVER written to the database and NEVER mixed with real
    // ESP32 readings. One shared walk so values drift smoothly, like a
    // real sensor, instead of jumping randomly on every poll.
    private static readonly object _virtualLock = new();
    private static readonly Random _virtualRandom = new();
    private static float _virtualSoil = 32f;
    private static float _virtualTemp = 31f;
    private static float _virtualHumidity = 62f;

    public SensorService(IAppDbContext db, IMLService mlService)
    {
        _db = db;
        _mlService = mlService;
    }

    public async Task<(SensorReading Reading, MLPredictionResultDto? Prediction)> IngestReadingAsync(SensorReadingDto dto, CancellationToken cancellationToken = default)
    {
        var reading = new SensorReading
        {
            SoilMoisture = dto.SoilMoisture,
            Temperature = dto.Temperature,
            Humidity = dto.Humidity,
            Source = dto.Source,
            DeviceId = dto.DeviceId,
            Timestamp = DateTime.UtcNow
        };

        _db.SensorReadings.Add(reading);
        await _db.SaveChangesAsync(cancellationToken);

        // Auto-predict via ML service
        var predictionResult = await _mlService.PredictAsync(
            dto.SoilMoisture, dto.Temperature, dto.Humidity, "iot", cancellationToken: cancellationToken);

        if (predictionResult != null)
        {
            var prediction = new Prediction
            {
                SoilMoisture = dto.SoilMoisture,
                Temperature = dto.Temperature,
                Humidity = dto.Humidity,
                WaterStressRisk = predictionResult.water_stress_risk,
                IrrigationRecommendation = predictionResult.irrigation_recommendation,
                Confidence = predictionResult.confidence,
                Explanation = predictionResult.explanation,
                Source = "iot",
                Timestamp = DateTime.UtcNow
            };
            _db.Predictions.Add(prediction);
            await _db.SaveChangesAsync(cancellationToken);
        }

        return (reading, predictionResult);
    }

    public async Task<IEnumerable<SensorReading>> GetHistoryAsync(int page = 1, int pageSize = 20, CancellationToken cancellationToken = default)
    {
        return await _db.SensorReadings
            .OrderByDescending(r => r.Timestamp)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);
    }

    public async Task<SensorReading?> GetLatestAsync(CancellationToken cancellationToken = default)
    {
        return await _db.SensorReadings
            .OrderByDescending(r => r.Timestamp)
            .FirstOrDefaultAsync(cancellationToken);
    }

    // GET /api/sensordata/virtual/latest — simulated demo reading.
    // No database access here on purpose: virtual data must never be stored
    // alongside real sensor readings.
    public Task<VirtualSensorReadingDto> GetVirtualLatestAsync(CancellationToken cancellationToken = default)
    {
        float soil, temp, humidity;
        lock (_virtualLock)
        {
            _virtualSoil = Math.Clamp(_virtualSoil + (float)(_virtualRandom.NextDouble() * 4 - 2), 15f, 65f);
            _virtualTemp = Math.Clamp(_virtualTemp + (float)(_virtualRandom.NextDouble() * 1.2 - 0.6), 24f, 38f);
            _virtualHumidity = Math.Clamp(_virtualHumidity + (float)(_virtualRandom.NextDouble() * 4 - 2), 45f, 90f);
            soil = _virtualSoil;
            temp = _virtualTemp;
            humidity = _virtualHumidity;
        }

        return Task.FromResult(new VirtualSensorReadingDto
        {
            DeviceId = "virtual-demo-01",
            DeviceName = "Virtual Device (Demo)",
            IsVirtual = true,
            SoilMoisture = (float)Math.Round(soil, 1),
            Temperature = (float)Math.Round(temp, 1),
            Humidity = (float)Math.Round(humidity, 1),
            Timestamp = DateTime.UtcNow,
            Note = "Simulated data — not real hardware."
        });
    }
}
