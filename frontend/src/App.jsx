import { useState, useEffect } from 'react';
import PredictForm from './components/PredictForm';
import SensorCard from './components/SensorCard';
import DemoDeviceCard from './components/DemoDeviceCard';
import LeafCheckPage from './components/LeafCheckPage';
import AboutPage from './components/AboutPage';
import SensorChart from './components/SensorChart';
import AlertBanner from './components/AlertBanner';
import PredictionHistory from './components/PredictionHistory';
import { getSensorHistory, getLatestReading, getPredictionHistory } from './api/agrosense';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [latestReading, setLatestReading] = useState(null);
  const [sensorHistory, setSensorHistory] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [lastAlert, setLastAlert] = useState({ risk: null, recommendation: null });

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

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="bg-emerald-700 text-white px-6 py-4 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/agrolens-logo-mark.webp" alt="AgroLens logo" className="h-11 w-11 rounded-xl shadow" />
            <div>
              <h1 className="text-xl font-bold tracking-tight">AgroSense AI</h1>
              <p className="text-emerald-200 text-xs">Hybrid IoT & Web-Based Crop Monitoring and Prediction System</p>
            </div>
          </div>
          <nav className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                view === 'dashboard' ? 'bg-white text-emerald-800' : 'text-emerald-100 hover:bg-emerald-800/60'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => setView('about')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                view === 'about' ? 'bg-white text-emerald-800' : 'text-emerald-100 hover:bg-emerald-800/60'
              }`}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setView('leaf-check')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                view === 'leaf-check' ? 'bg-white text-emerald-800' : 'text-emerald-100 hover:bg-emerald-800/60'
              }`}
            >
              Leaf Doctor
            </button>
          </nav>
        </div>
      </header>

      {view === 'about' ? (
        <AboutPage onBack={() => setView('dashboard')} />
      ) : view === 'leaf-check' ? (
        <LeafCheckPage onBack={() => setView('dashboard')} />
      ) : (
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Alert Banner */}
        <AlertBanner risk={lastAlert.risk} recommendation={lastAlert.recommendation} />

        {/* Live IoT Sensor — two device rows (Boss spec, 1 Dec 2026) */}
        {/* Row 1 = real ESP32 hardware ("AgroSense Device", Offline). */}
        {/* Row 2 = animated field demo ("Demo Device", Live Demo ON/OFF). */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <SensorCard reading={latestReading} live={!!latestReading} />
            <DemoDeviceCard />
          </div>
          <div className="space-y-6">
            <PredictForm />
          </div>
        </div>

        {/* Historical Sensor Chart */}
        <SensorChart data={sensorHistory} />

        {/* Prediction History Table */}
        <PredictionHistory predictions={predictions} />
      </main>
      )}

      <footer className="text-center text-xs text-gray-400 py-6 border-t border-gray-200 mt-10">
        <img src="/agrolens-logo.png" alt="AgroLens" className="h-14 mx-auto mb-2" />
        AgroSense AI · Intelligent Irrigation Decision Support · Powered by ASP.NET Core, FastAPI & React
      </footer>
    </div>
  );
}
