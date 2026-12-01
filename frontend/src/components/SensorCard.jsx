import { Droplets, Thermometer, Wind, Wifi, WifiOff } from 'lucide-react';
import { formatApiTime } from '../utils/dates';

export default function SensorCard({ reading, live = false }) {
  if (!reading) {
    return (
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          📡 AgroSense Device
          <span className="ml-auto flex items-center gap-1 text-xs text-gray-400">
            <WifiOff size={14} /> Offline
          </span>
        </h2>
        <p className="text-xs text-gray-500 -mt-3 mb-2">Row 1 — real ESP32 hardware</p>
        <p className="text-gray-400 text-sm py-8 text-center">Real ESP32 hardware — currently Offline. No sensor data yet. Run the demo from the Virtual Device (Demo) below.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        📡 AgroSense Device
        {live && (
          <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
            <Wifi size={14} /> Live
          </span>
        )}
      </h2>
      <div className="grid grid-cols-3 gap-4">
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
      <p className="text-xs text-gray-400 mt-4 text-right">
        Device: {reading.deviceId ?? 'unknown'} · {reading.timestamp ? formatApiTime(reading.timestamp) : ''}
      </p>
    </div>
  );
}
