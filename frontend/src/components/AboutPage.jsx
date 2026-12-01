export default function AboutPage({ onBack }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="text-emerald-700 font-semibold hover:underline"
      >
        ← Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-bold">About AgroSense AI</h2>
        <p className="text-gray-600 mt-3 leading-relaxed">
          AgroSense AI is a hybrid IoT &amp; web-based crop monitoring and
          prediction system. Sensors in the field measure soil moisture,
          temperature and humidity; a machine-learning model predicts the
          water-stress risk of the crop (Low / Medium / High) and estimates
          how much irrigation the plot needs, in millimetres and litres.
        </p>
        <p className="text-gray-600 mt-3 leading-relaxed">
          The dashboard shows a live Demo Device — an animated field that
          runs by itself and shows how the device connects to the field and
          how irrigation responds. Leaf Check uses a trained CNN to look at
          a tomato leaf photo and tell whether the leaf is healthy or which
          disease it has. The device itself carries an ESP32-CAM, so it can
          photograph leaves in the field and send the photo to the leaf
          service for diagnosis — the Leaf Check page also accepts photos
          taken with a phone. The leaf CNN behind the Leaf Doctor page is
          Tahmidul Alam Ahad's own contribution to the project.
        </p>
        <p className="text-gray-600 mt-3 leading-relaxed">
          It is built to help farmers decide <em>when</em> and <em>how
          much</em> to irrigate, so water is not wasted and crops are not
          stressed. This is the ML Lab project (ML702) of the team below.
        </p>

        <h3 className="text-lg font-bold mt-6 mb-2">Tech Stack</h3>
        <ul className="list-disc list-inside text-gray-600 space-y-1">
          <li>Backend — ASP.NET Core 10 (Clean Architecture, EF Core)</li>
          <li>ML service — FastAPI + Random Forest (water-stress prediction &amp; irrigation estimate)</li>
          <li>Leaf service — FastAPI + MobileNetV2 CNN (tomato leaf-disease detection)</li>
          <li>Dashboard — React 19 + Vite + Tailwind CSS</li>
          <li>Data — SQLite / NeonDB; device readings from ESP32 sensors</li>
        </ul>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold mb-3">Project Contributors</h3>
        <table className="w-full text-sm border border-emerald-100 rounded-xl overflow-hidden">
          <thead>
            <tr className="bg-emerald-700 text-white">
              <th className="text-left font-semibold px-4 py-2">Name</th>
              <th className="text-left font-semibold px-4 py-2">Student ID</th>
              <th className="text-left font-semibold px-4 py-2">Role</th>
            </tr>
          </thead>
          <tbody className="text-gray-700">
            <tr className="border-t border-emerald-100 bg-white">
              <td className="px-4 py-2 font-medium">Md. Tahmidul Alam Ahad</td>
              <td className="px-4 py-2">230241121</td>
              <td className="px-4 py-2">Backend API &amp; Ingestion; Leaf CNN (Leaf Doctor)</td>
            </tr>
            <tr className="border-t border-emerald-100 bg-emerald-50/60">
              <td className="px-4 py-2 font-medium">Abdur Rahman</td>
              <td className="px-4 py-2">230241117</td>
              <td className="px-4 py-2">ML &amp; Inference</td>
            </tr>
            <tr className="border-t border-emerald-100 bg-white">
              <td className="px-4 py-2 font-medium">Mohammad Tareq Aziz</td>
              <td className="px-4 py-2">230241097</td>
              <td className="px-4 py-2">Frontend Dashboard</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
