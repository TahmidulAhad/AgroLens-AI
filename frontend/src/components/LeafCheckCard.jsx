import { useRef, useState } from 'react';

const LEAF_API_URL = import.meta.env.VITE_LEAF_API_URL || 'http://127.0.0.1:8001';

// General care guidance per disease (curated static text, NOT model output).
// Keep it to simple, safe steps; for a sure diagnosis talk to an
// agriculture officer.
const CARE_ADVICE = {
  Healthy: 'Pata sustho ache. Niyomito porjobekkhon chaliye jan.',
  Bacterial_spot:
    'Akranto pata soriye felun. Pata vijiye pani diben na; gachher charpashe batas cholachol rakhun.',
  Early_blight:
    'Akranto pata soran, goray pani din (patay na), gachher niche porishkar rakhun.',
  Late_blight:
    'Joruri — akranto ongsho druto alada korun, jate rog na chhoray. Krishi officer-er poramorsho nin.',
  Leaf_mold:
    'Batas cholachol baran, patay pani jomte diben na, akranto pata soriye felun.',
};

const SEVERITY_STYLE = {
  low: 'bg-emerald-100 text-emerald-800',
  medium: 'bg-amber-100 text-amber-800',
  high: 'bg-red-100 text-red-800',
};

export default function LeafCheckCard() {
  const [photo, setPhoto] = useState(null); // File
  const [preview, setPreview] = useState(null); // object URL
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const onPick = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const checkLeaf = async () => {
    if (!photo) return;
    setChecking(true);
    setResult(null);
    setError(null);
    try {
      const form = new FormData();
      form.append('image', photo);
      const res = await fetch(`${LEAF_API_URL}/predict`, {
        method: 'POST',
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Leaf service theke uttor pelam na.');
        return;
      }
      setResult(data);
    } catch {
      setError(
        'Leaf service cholche na — run_all.bat-er 4th window (Leaf Service, port 8001) start korun.'
      );
    } finally {
      setChecking(false);
    }
  };

  const clearPhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(null);
    setPreview(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold flex items-center gap-2">🍃 Leaf Check</h2>
        <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full">
          TOMATO · CNN
        </span>
      </div>
      <p className="text-sm text-gray-500 mt-1">
        Tomato pata-r chobi din — model bole dibe pata sustho, na kon rog.
      </p>

      {/* Photo picker + preview */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onPick}
      />
      <div className="mt-4">
        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Leaf photo"
              className="w-full max-h-64 object-contain rounded-xl bg-gray-100"
            />
            <button
              type="button"
              onClick={clearPhoto}
              className="absolute top-2 right-2 bg-white/90 text-gray-700 text-xs font-semibold px-2 py-1 rounded-full shadow"
            >
              ✕ Soran
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current && inputRef.current.click()}
            className="w-full border-2 border-dashed border-emerald-300 rounded-xl py-8 text-emerald-700 font-semibold hover:bg-emerald-50"
          >
            📷 Pata-r chobi tulun / upload korun
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={checkLeaf}
        disabled={!photo || checking}
        className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-xl"
      >
        {checking ? 'Dekha hocche…' : '🔍 Check Leaf'}
      </button>

      {/* Error */}
      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="mt-4 rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-lg font-bold">{result.bangla_name}</p>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  SEVERITY_STYLE[result.severity] || SEVERITY_STYLE.medium
                }`}
              >
                {result.severity === 'low'
                  ? 'Sustho'
                  : result.severity === 'high'
                    ? 'Guruttopurno'
                    : 'Majhari'}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {result.disease} · Confidence {result.confidence}%
            </p>
          </div>
          <div className="px-4 py-3 space-y-2">
            <p className="text-sm">
              <span className="font-semibold">Ki korben: </span>
              {CARE_ADVICE[result.disease] || 'Krishi officer-er poramorsho nin.'}
            </p>
            {result.confidence < 60 && (
              <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Confidence kom — nishchit na. Porishkar alo-te abar ekta chobi tulun.
              </p>
            )}
            {result.top3 && result.top3.length > 1 && (
              <div className="text-xs text-gray-500">
                <p className="font-semibold text-gray-600">Onno somvabona:</p>
                {result.top3.slice(1).map((t) => (
                  <p key={t.disease}>
                    {t.disease} — {t.confidence}%
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-4">
        Model: MobileNetV2 · Tomato 5 rog · Val accuracy 89.3% (lab chobi-te mapa).
        Poramorsho-gulo sadharon jotno nirdeshona; nischito hote krishi
        officer-er sathe kotha bolun.
      </p>
    </div>
  );
}
