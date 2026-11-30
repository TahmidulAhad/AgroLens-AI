import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatApiTime } from '../utils/dates';

export default function SensorChart({ data = [] }) {
  const chartData = data.map((r) => ({
    time: formatApiTime(r.timestamp, { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    soilMoisture: r.soilMoisture,
    temperature: r.temperature,
    humidity: r.humidity,
  })).reverse();

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">📈 Sensor History</h2>
      {chartData.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-10">No historical data recorded yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="time" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="soilMoisture" name="Soil Moisture (%)" stroke="#3b82f6" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="temperature" name="Temperature (°C)" stroke="#f97316" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="humidity" name="Humidity (%)" stroke="#0ea5e9" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
