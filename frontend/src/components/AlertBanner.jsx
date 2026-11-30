export default function AlertBanner({ risk, recommendation }) {
  if (!risk || risk === 'Low') return null;

  const styles = {
    High:   { bg: 'bg-red-600',    emoji: '🚨', msg: 'CRITICAL: Irrigation required immediately!' },
    Medium: { bg: 'bg-yellow-500', emoji: '⚠️',  msg: 'WARNING: Monitor soil moisture closely.' },
  };

  const s = styles[risk] || styles.Medium;

  return (
    <div className={`${s.bg} text-white rounded-xl px-5 py-3 flex items-center gap-3 shadow`}>
      <span className="text-2xl">{s.emoji}</span>
      <div>
        <p className="font-bold">{s.msg}</p>
        <p className="text-sm opacity-90">Recommendation: {recommendation}</p>
      </div>
    </div>
  );
}
