import { useState } from 'react';
import { predictManual } from '../api/agrosense';
import { Droplets, Thermometer, Wind, Loader2 } from 'lucide-react';

const RISK_COLORS = {
  High:   { bg: 'bg-red-50',    badge: 'bg-red-100 text-red-800',    border: 'border-red-300' },
  Medium: { bg: 'bg-yellow-50', badge: 'bg-yellow-100 text-yellow-800', border: 'border-yellow-300' },
  Low:    { bg: 'bg-green-50',  badge: 'bg-green-100 text-green-800', border: 'border-green-300' },
};

export default function PredictForm() {
  const [form, setForm] = useState({ soil_moisture: 30, temperature: 32, humidity: 60, area_m2: 100 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: parseFloat(e.target.value) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await predictManual(form);
      setResult(res.data);
    } catch {
      setError('Could not reach API. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const colors = result ? RISK_COLORS[result.waterStressRisk] || RISK_COLORS.Medium : null;

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        🧪 Manual Simulation
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1 flex items-center gap-1">
            <Droplets size={14} /> Soil Moisture (%)
          </label>
          <input
            type="range" name="soil_moisture" min={0} max={100} step={1}
            value={form.soil_moisture} onChange={handleChange}
            className="w-full accent-green-600"
          />
          <span className="text-sm text-gray-500">{form.soil_moisture}%</span>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1 flex items-center gap-1">
            <Thermometer size={14} /> Temperature (°C)
          </label>
          <input
            type="range" name="temperature" min={0} max={50} step={0.5}
            value={form.temperature} onChange={handleChange}
            className="w-full accent-orange-500"
          />
          <span className="text-sm text-gray-500">{form.temperature}°C</span>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1 flex items-center gap-1">
            <Wind size={14} /> Humidity (%)
          </label>
          <input
            type="range" name="humidity" min={0} max={100} step={1}
            value={form.humidity} onChange={handleChange}
            className="w-full accent-blue-500"
          />
          <span className="text-sm text-gray-500">{form.humidity}%</span>
        </div>

        <div>
          <label htmlFor="area_m2" className="block text-sm font-medium text-gray-600 mb-1">
            Plot Area (m²)
          </label>
          <input
            id="area_m2"
            type="number"
            name="area_m2"
            min="0.1"
            max="100000"
            step="0.1"
            value={form.area_m2}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {loading ? <><Loader2 size={16} className="animate-spin" /> Predicting...</> : '🔍 Run Prediction'}
        </button>
      </form>

      {error && <p className="mt-3 text-red-600 text-sm">{error}</p>}

      {result && (
        <div className={`mt-4 p-4 rounded-xl border ${colors.bg} ${colors.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-700">Water Stress Risk</span>
            <span className={`px-3 py-1 rounded-full text-sm font-bold ${colors.badge}`}>
              {result.waterStressRisk}
            </span>
          </div>
          <p className="text-sm text-gray-700 mb-1">
            <strong>Recommendation:</strong> {result.irrigationRecommendation}
          </p>
          <p className="text-sm text-gray-700 mb-1">
            <strong>Confidence:</strong> {(result.confidence * 100).toFixed(1)}%
          </p>
          <p className="text-sm text-gray-700 mb-1">
            <strong>Estimated irrigation:</strong> {result.irrigationNeedMm} mm
            {result.irrigationVolumeLiters != null
              ? ` (${result.irrigationVolumeLiters.toLocaleString()} L for ${form.area_m2} m²)`
              : ''}
          </p>
          <p className="text-xs text-gray-500 mt-2 italic">{result.explanation}</p>
        </div>
      )}
      <p className="mt-3 text-xs text-amber-700">
        Irrigation amount is an experimental estimate trained on synthetic data, not field-validated advice.
      </p>
    </div>
  );
}
