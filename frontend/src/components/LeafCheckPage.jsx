import LeafCheckCard from './LeafCheckCard';

// Dedicated Leaf Check page (same view-switch pattern as AboutPage).
// The card gets a wider column here than it had on the dashboard.
export default function LeafCheckPage({ onBack }) {
  return (
    <div className="max-w-2xl mx-auto px-6 py-6 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="text-emerald-700 font-semibold hover:underline"
      >
        ← Back to Dashboard
      </button>
      <h2 className="text-2xl font-bold">Leaf Doctor</h2>
      <LeafCheckCard />
    </div>
  );
}
