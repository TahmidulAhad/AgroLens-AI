import { useState, useEffect, useRef, useCallback } from 'react';

import { Droplets, Thermometer, Wind, Play, Pause, Loader2, Sprout } from 'lucide-react';

import { formatApiTime } from '../utils/dates';

import { getVirtualLatestReading, predictDemo } from '../api/agrosense';

const RISK_BADGE = {
  High: 'bg-red-100 text-red-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-green-100 text-green-800',
};

// Demo Device: ONE animated field scene — the device standing in the soil,
// how it connects to the dashboard, and what happens when Live Demo is ON.
// Readings come from the demo device itself (GET /api/sensordata/virtual/latest)
// — no weather, no location, no geolocation anywhere.
// The VIRTUAL / DEMO label must stay on this card: never present these
// readings as real hardware data.
export default function DemoDeviceCard() {
  const [liveOn, setLiveOn] = useState(false);
  const [reading, setReading] = useState(null);
  const [error, setError] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const lastPredictRef = useRef(0);

  // Auto-predict with the current reading, at most once every 15 s while ON,
  // so the demo never spams the prediction history. Single RF result only.
  const maybePredict = useCallback(async (r) => {
    if (!r) return;
    const now = Date.now();
    if (now - lastPredictRef.current < 15000) return;
    lastPredictRef.current = now;
    setPredicting(true);
    try {
      const res = await predictDemo(r);
      setPrediction(res.data);
    } catch {
      // Keep the last result on screen; retry on the next tick.
    } finally {
      setPredicting(false);
    }
  }, []);

  // Live Demo ON: poll the demo device every 5 s. OFF: everything pauses
  // and the last readings stay frozen on screen.
  useEffect(() => {
    if (!liveOn) return;
    let cancelled = false;
    const fetchOnce = async () => {
      try {
        const res = await getVirtualLatestReading();
        if (cancelled) return;
        setReading(res.data);
        setError('');
        maybePredict(res.data);
      } catch {
        if (!cancelled) setError('Could not reach API. Make sure the backend and ML service are running.');
      }
    };
    fetchOnce();
    const id = setInterval(fetchOnce, 5000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [liveOn, maybePredict]);

  const soil = reading?.soilMoisture;
  const irrigating =
    liveOn &&
    !!prediction &&
    (prediction.irrigationRecommendation || '').toLowerCase().includes('irrigation needed');

  // Soil colour: dry = light tan, wet = dark brown. The field visibly
  // darkens as the soil gets wetter, and lightens as it dries.
  const soilFill = (() => {
    const m = Math.max(0, Math.min(100, soil ?? 0)) / 100;
    const dry = [217, 179, 128];
    const wet = [107, 68, 35];
    const c = dry.map((d, i) => Math.round(d + (wet[i] - d) * m));
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  })();

  // Crop rows for the field scene.
  const plants = [];
  for (let row = 0; row < 3; row++) {
    for (let x = 22; x < 392; x += 30) {
      plants.push({ x, y: 132 + row * 8, delay: `${((x + row * 13) % 10) * 0.25}s` });
    }
  }
  const drops = [70, 120, 170, 230, 290, 340].map((x, i) => ({ x, delay: `${i * 0.18}s` }));

  return (
    <div className="bg-amber-50/60 border-2 border-dashed border-amber-400 rounded-2xl shadow p-6">
      <style>{`
        @keyframes demo-dash { to { stroke-dashoffset: -24; } }
        .demo-flow { stroke-dasharray: 6 6; animation: demo-dash 1s linear infinite; }
        @keyframes demo-wave { 0% { opacity: .9; transform: scale(.55); } 100% { opacity: 0; transform: scale(1.5); } }
        .demo-wave { transform-box: fill-box; transform-origin: center; animation: demo-wave 1.6s ease-out infinite; }
        @keyframes demo-drop { 0% { transform: translateY(0); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateY(46px); opacity: 0; } }
        .demo-drop { animation: demo-drop 1.1s ease-in infinite; }
        @keyframes demo-drift { 0% { transform: translateX(-8px); } 100% { transform: translateX(14px); } }
        .demo-cloud { animation: demo-drift 6s ease-in-out infinite alternate; }
        @keyframes demo-sway { 0% { transform: rotate(-3deg); } 100% { transform: rotate(3deg); } }
        .demo-plant { transform-box: fill-box; transform-origin: 50% 100%; animation: demo-sway 3s ease-in-out infinite alternate; }
        @keyframes demo-blink { 0%, 100% { opacity: 1; } 50% { opacity: .2; } }
        .demo-blink { animation: demo-blink 1s steps(2) infinite; }
        @keyframes demo-pulse-dot { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
        .demo-live-dot { animation: demo-pulse-dot 1.2s ease-in-out infinite; }
        .demo-paused * { animation-play-state: paused !important; }
      `}</style>

      <h2 className="text-lg font-semibold text-gray-800 mb-1 flex items-center gap-2">
        <Sprout size={20} className="text-amber-600" />
        Demo Device
        <span className="ml-auto px-2 py-1 rounded-full text-[11px] font-bold tracking-wide bg-amber-500 text-white">
          VIRTUAL / DEMO
        </span>
      </h2>
      <p className="text-xs text-amber-700 mb-4">
        Simulated data, not real hardware — readings come from the demo device itself, no weather, no location.
      </p>

      {/* ── Animated field scene ─────────────────────────────────── */}
      <div className={`relative rounded-xl overflow-hidden border border-amber-200 ${liveOn ? '' : 'demo-paused'}`}>
        <svg viewBox="0 0 400 230" className="w-full block" role="img" aria-label="Animated demo field with the AgroSense device">
          <defs>
            <linearGradient id="demo-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#aedcff" />
              <stop offset="100%" stopColor="#eaf7ff" />
            </linearGradient>
          </defs>

          {/* Sky + sun + drifting clouds */}
          <rect x="0" y="0" width="400" height="118" fill="url(#demo-sky)" />
          <circle cx="54" cy="36" r="20" fill="#fbbf24" />
          <g stroke="#f59e0b" strokeWidth="2" strokeLinecap="round">
            <line x1="54" y1="8" x2="54" y2="2" />
            <line x1="54" y1="70" x2="54" y2="64" />
            <line x1="26" y1="36" x2="20" y2="36" />
            <line x1="88" y1="36" x2="82" y2="36" />
          </g>
          <g className="demo-cloud" fill="#ffffff" opacity="0.95">
            <ellipse cx="150" cy="30" rx="22" ry="9" />
            <ellipse cx="166" cy="26" rx="16" ry="8" />
          </g>
          <g className="demo-cloud" fill="#ffffff" opacity="0.85" style={{ animationDuration: '8s' }}>
            <ellipse cx="270" cy="52" rx="18" ry="7" />
            <ellipse cx="284" cy="48" rx="12" ry="6" />
          </g>

          {/* Field bed + crop rows */}
          <rect x="0" y="118" width="400" height="16" fill="#7fb069" />
          {plants.map((p, i) => (
            <g key={i} className="demo-plant" style={{ animationDelay: p.delay }} transform={`translate(${p.x} ${p.y})`}>
              <path d="M0,0 Q-4,-9 -8,-11 M0,0 Q4,-9 8,-11 M0,0 L0,-12" stroke="#2f7d32" strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
          ))}

          {/* Soil — darkens as moisture rises */}
          <rect x="0" y="150" width="400" height="80" fill={soilFill} style={{ transition: 'fill 1s ease' }} />
          <rect x="0" y="150" width="400" height="4" fill="#00000022" />

          {/* Device node stuck in the soil */}
          <rect x="196" y="128" width="8" height="34" fill="#334155" />
          <rect x="188" y="116" width="24" height="14" rx="3" fill="#0f766e" />
          <line x1="200" y1="116" x2="200" y2="102" stroke="#334155" strokeWidth="2" />
          <circle cx="200" cy="100" r="3.5" fill="#ef4444" className={liveOn ? 'demo-blink' : ''} />
          {liveOn && (
            <g fill="none" stroke="#0ea5e9" strokeWidth="2">
              <circle cx="200" cy="100" r="10" className="demo-wave" />
              <circle cx="200" cy="100" r="10" className="demo-wave" style={{ animationDelay: '0.55s' }} />
              <circle cx="200" cy="100" r="10" className="demo-wave" style={{ animationDelay: '1.1s' }} />
            </g>
          )}

          {/* Connection: device → dashboard cloud (animated flow) */}
          <path d="M212,108 C260,80 300,62 336,54" fill="none" stroke="#0ea5e9" strokeWidth="2" className={liveOn ? 'demo-flow' : ''} strokeDasharray="6 6" />
          {liveOn && (
            <g fill="#0ea5e9">
              <circle r="3.5">
                <animateMotion dur="2s" repeatCount="indefinite" path="M212,108 C260,80 300,62 336,54" />
              </circle>
              <circle r="3.5">
                <animateMotion dur="2s" begin="1s" repeatCount="indefinite" path="M212,108 C260,80 300,62 336,54" />
              </circle>
            </g>
          )}
          <g fill="#ffffff" stroke="#cbd5e1" strokeWidth="1">
            <ellipse cx="348" cy="44" rx="18" ry="9" />
            <ellipse cx="360" cy="40" rx="13" ry="8" />
            <ellipse cx="336" cy="40" rx="11" ry="7" />
          </g>
          <rect x="330" y="56" width="36" height="24" rx="3" fill="#1e293b" />
          <rect x="334" y="60" width="28" height="14" rx="1" fill="#38bdf8" />
          <text x="348" y="94" fontSize="9" textAnchor="middle" fill="#475569">Dashboard</text>

          {/* Irrigation water droplets */}
          {irrigating &&
            drops.map((d, i) => (
              <circle key={i} cx={d.x} cy="118" r="3.5" fill="#38bdf8" className="demo-drop" style={{ animationDelay: d.delay }} />
            ))}
        </svg>

        {!liveOn && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
            <span className="bg-white/95 text-gray-700 text-sm font-semibold px-4 py-2 rounded-full shadow">
              ⏸ Demo paused — press Start Live Demo
            </span>
          </div>
        )}
      </div>

      {/* ── Live readings ────────────────────────────────────────── */}
      {liveOn && !reading ? (
        <p className="text-gray-500 text-sm py-6 text-center">Starting demo device…</p>
      ) : (
        reading && (
          <>
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="text-center p-3 bg-blue-50 rounded-xl">
                <Droplets size={24} className="mx-auto text-blue-500 mb-1" />
                <p className="text-2xl font-bold text-blue-700">{reading.soilMoisture ?? '--'}%</p>
                <p className="text-xs text-gray-500">Soil Moisture</p>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-xl">
                <Thermometer size={24} className="mx-auto text-orange-500 mb-1" />
                <p className="text-2xl font-bold text-orange-700">{reading.temperature ?? '--'}°C</p>
                <p className="text-xs text-gray-500">Temperature</p>
              </div>
              <div className="text-center p-3 bg-sky-50 rounded-xl">
                <Wind size={24} className="mx-auto text-sky-500 mb-1" />
                <p className="text-2xl font-bold text-sky-700">{reading.humidity ?? '--'}%</p>
                <p className="text-xs text-gray-500">Humidity</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-right">
              Device: {reading.deviceId ?? 'virtual-demo-01'} · {reading.timestamp ? formatApiTime(reading.timestamp) : ''}
              {liveOn ? ' · live (5 s refresh)' : ' · paused'}
            </p>
          </>
        )
      )}

      {/* ── Live Demo toggle ─────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setLiveOn((v) => !v)}
        className={`mt-4 w-full font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer text-white ${
          liveOn ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
        }`}
      >
        {liveOn ? (
          <>
            <Pause size={18} /> Stop Live Demo
            <span className="ml-1 inline-block w-2.5 h-2.5 rounded-full bg-white demo-live-dot" />
          </>
        ) : (
          <>
            <Play size={18} /> Start Live Demo
          </>
        )}
      </button>
      <p className="text-xs text-gray-500 mt-2 text-center">
        {liveOn
          ? 'LIVE — the field, readings and irrigation update by themselves.'
          : 'Press Start Live Demo and the field will run by itself, like the rover demo.'}
      </p>

      {error && <p className="mt-3 text-red-600 text-sm">{error}</p>}

      {/* ── Auto irrigation result (single RF prediction) ────────── */}
      {predicting && !prediction && (
        <p className="mt-3 text-sm text-gray-500 flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" /> Checking irrigation…
        </p>
      )}
      {prediction && (
        <div
          className={`mt-4 p-4 rounded-xl border ${
            prediction.waterStressRisk === 'High'
              ? 'bg-red-50 border-red-300'
              : prediction.waterStressRisk === 'Medium'
                ? 'bg-yellow-50 border-yellow-300'
                : 'bg-green-50 border-green-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-700">Water Stress Risk</span>
            <span
              className={`px-3 py-1 rounded-full text-sm font-bold ${
                RISK_BADGE[prediction.waterStressRisk] || RISK_BADGE.Medium
              }`}
            >
              {prediction.waterStressRisk}
            </span>
          </div>
          <p className="text-sm text-gray-700 mb-1">
            <strong>Recommendation:</strong> {prediction.irrigationRecommendation}
          </p>
          <p className="text-sm text-gray-700 mb-1">
            <strong>Confidence:</strong> {(prediction.confidence * 100).toFixed(1)}%
          </p>
          <p className="text-sm text-gray-700 mb-1">
            <strong>Estimated irrigation:</strong> {prediction.irrigationNeedMm} mm
            {prediction.irrigationVolumeLiters != null
              ? ` (${prediction.irrigationVolumeLiters.toLocaleString()} L for 100 m²)`
              : ''}
          </p>
          {irrigating && (
            <p className="text-sm font-semibold text-blue-700 mt-2">💧 Irrigation running — water is falling on the field.</p>
          )}
          <p className="text-xs text-gray-500 mt-2 italic">{prediction.explanation}</p>
          <p className="text-xs text-gray-400 mt-1">Auto-updated while Live Demo is ON (at most once every 15 s).</p>
        </div>
      )}
    </div>
  );
}
