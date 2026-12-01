namespace AgroSense.Application.DTOs;

// GET /api/sensordata/virtual/latest response.
// ASP.NET serialises to camelCase: deviceId, deviceName, isVirtual,
// soilMoisture, temperature, humidity, timestamp, note.
public class VirtualSensorReadingDto
{
    public string DeviceId { get; set; } = "virtual-demo-01";
    public string DeviceName { get; set; } = "Virtual Device (Demo)";
    public bool IsVirtual { get; set; } = true;
    public float SoilMoisture { get; set; }
    public float Temperature { get; set; }
    public float Humidity { get; set; }
    public DateTime Timestamp { get; set; }
    public string Note { get; set; } = "Simulated data — not real hardware.";
}
