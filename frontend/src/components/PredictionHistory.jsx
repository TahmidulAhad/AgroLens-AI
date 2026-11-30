import { formatApiTime } from '../utils/dates';

const BADGE = {
  High:   'bg-red-100 text-red-700',
  Medium: 'bg-yellow-100 text-yellow-700',
  Low:    'bg-green-100 text-green-700',
};

export default function PredictionHistory({ predictions = [] }) {
  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">🕘 Prediction History</h2>
      {predictions.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-6">No predictions yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 text-xs border-b">
                <th className="text-left py-2">Time</th>
                <th className="text-left py-2">Soil %</th>
                <th className="text-left py-2">Temp °C</th>
                <th className="text-left py-2">Humidity %</th>
                <th className="text-left py-2">Risk</th>
                <th className="text-left py-2">Recommendation</th>
                <th className="text-left py-2">Source</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 text-gray-500">{formatApiTime(p.timestamp)}</td>
                  <td className="py-2 font-medium">{p.soilMoisture}%</td>
                  <td className="py-2">{p.temperature}°C</td>
                  <td className="py-2">{p.humidity}%</td>
                  <td className="py-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${BADGE[p.waterStressRisk] || BADGE.Medium}`}>
                      {p.waterStressRisk}
                    </span>
                  </td>
                  <td className="py-2 text-gray-700">{p.irrigationRecommendation}</td>
                  <td className="py-2 text-xs text-gray-400 uppercase">{p.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
