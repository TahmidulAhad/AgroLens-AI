import { useState, useEffect } from 'react';
import PredictForm from './components/PredictForm';
import SensorCard from './components/SensorCard';
import VirtualSensorCard from './components/VirtualSensorCard';
import SensorChart from './components/SensorChart';
import AlertBanner from './components/AlertBanner';
import PredictionHistory from './components/PredictionHistory';
import { getSensorHistory, getLatestReading, getPredictionHistory, getVirtualLatestReading } from './api/agrosense';

export default function App() {
  const [latestReading, setLatestReading] = useState(null);
  const [sensorHistory, setSensorHistory] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [lastAlert, setLastAlert] = useState({ risk: null, recommendation: null });

  const [virtualReading, setVirtualReading] = useState(null);
  const [virtualError, setVirtualError] = useState(false);

  const refresh = async () => {
    try {
      const [latest, history, preds] = await Promise.all([
        getLatestReading(),
        getSensorHistory(),
        getPredictionHistory(),
      ]);
      setLatestReading(latest.data);
      setSensorHistory(history.data || []);
      setPredictions(preds.data || []);

      if (preds.data && preds.data.length > 0) {
        const latestPred = preds.data[0];
        setLastAlert({ risk: latestPred.waterStressRisk, recommendation: latestPred.irrigationRecommendation });
      }
    } catch {
      // Backend not currently reachable
    }
  };

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 8000);
    return () => clearInterval(interval);
  }, []);

  // Virtual Device (Demo): live simulated readings, polled every 5 s.
  // Separate from the 8 s real-sensor refresh above — the two devices
  // are independent by design.
  useEffect(() => {
    const fetchVirtual = async () => {
      try {
        const res = await getVirtualLatestReading();
        setVirtualReading(res.data);
        setVirtualError(false);
      } catch {
        // Keep the last simulated reading on screen; retry on next tick.
        setVirtualError(true);
      }
    };

    fetchVirtual();
    const virtualInterval = setInterval(fetchVirtual, 5000);
    return () => clearInterval(virtualInterval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="bg-emerald-700 text-white px-6 py-4 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌾</span>
            <div>
              <h1 className="text-xl font-bold tracking-tight">AgroSense AI</h1>
              <p className="text-emerald-200 text-xs">Hybrid IoT & Web-Based Crop Monitoring and Prediction System</p>
            </div>
          </div>
          <div className="text-right text-xs text-emerald-100 bg-emerald-800/60 px-4 py-2 rounded-xl">
            <p className="font-semibold text-white">Project Contributors</p>
            <p>Md. Tahmidul Alam Ahad (230241121) · Abdur Rahman (230241117) · Mohammad Tareq Aziz (230241097)</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Alert Banner */}
        <AlertBanner risk={lastAlert.risk} recommendation={lastAlert.recommendation} />

        {/* Live IoT Sensor — two device rows (Boss spec, 1 Dec 2026) */}
        {/* Row 1 = real ESP32 hardware ("AgroSense Device", Offline). */}
        {/* Row 2 = simulated sensor ("Virtual Device (Demo)", live). */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <SensorCard reading={latestReading} live={!!latestReading} />
            <VirtualSensorCard reading={virtualReading} error={virtualError} />
          </div>
          <PredictForm />
        </div>

        {/* Historical Sensor Chart */}
        <SensorChart data={sensorHistory} />

        {/* Prediction History Table */}
        <PredictionHistory predictions={predictions} />
      </main>

      <footer className="text-center text-xs text-gray-400 py-6 border-t border-gray-200 mt-10">
        AgroSense AI · Intelligent Irrigation Decision Support · Powered by ASP.NET Core, FastAPI & React
      </footer>
    </div>
  );
}
