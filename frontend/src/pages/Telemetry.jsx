import { useEffect, useState } from 'react';
import { api } from '../api';

const ENGINE_COLORS = {
  Good: 'text-green-600',
  Warning: 'text-yellow-600',
  Critical: 'text-red-600',
};

export default function Telemetry() {
  const [telemetry, setTelemetry] = useState(null);
  const [aircraft, setAircraft] = useState([]);
  const [aircraftId, setAircraftId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getAircraft()
      .then((list) => {
        setAircraft(list);
        if (list.length > 0) {
          setAircraftId(list[0].aircraft_id);
        }
      })
      .catch((err) => setError(err.message));
  }, []);

  const loadTelemetry = () => {
    if (!aircraftId) return;
    setLoading(true);
    api.getTelemetry(aircraftId)
      .then(setTelemetry)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!aircraftId) return undefined;
    loadTelemetry();
    const interval = setInterval(loadTelemetry, 5000);
    return () => clearInterval(interval);
  }, [aircraftId]);

  const metrics = telemetry
    ? [
        { label: 'Fuel Level', value: `${telemetry.fuel_level}%`, icon: '⛽', color: 'text-blue-600' },
        { label: 'Altitude', value: `${telemetry.altitude?.toLocaleString()} ft`, icon: '📐', color: 'text-purple-600' },
        { label: 'Speed', value: `${telemetry.speed} km/h`, icon: '💨', color: 'text-green-600' },
        { label: 'Engine Health', value: telemetry.engine_health, icon: '🔧', color: ENGINE_COLORS[telemetry.engine_health] || 'text-orange-600' },
        { label: 'Temperature', value: `${telemetry.temperature}°C`, icon: '🌡️', color: 'text-cyan-600' },
        { label: 'Signal Strength', value: `${telemetry.signal_strength}%`, icon: '📶', color: 'text-indigo-600' },
        { label: 'Battery Status', value: `${telemetry.battery_status}%`, icon: '🔋', color: 'text-emerald-600' },
      ]
    : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold text-aerotitan-900">Telemetry Dashboard</h2>
          <p className="text-slate-600 mt-1">Live aircraft telemetry (refreshes every 5 seconds)</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium">Aircraft:</label>
          <select
            className="input-field w-48"
            value={aircraftId}
            onChange={(e) => setAircraftId(e.target.value)}
          >
            {aircraft.map((a) => (
              <option key={a.aircraft_id} value={a.aircraft_id}>
                {a.aircraft_id} — {a.aircraft_name}
              </option>
            ))}
          </select>
          <button className="btn-primary" onClick={loadTelemetry}>Refresh</button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}

      {loading && !telemetry ? (
        <p className="text-slate-500">Loading telemetry...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {metrics.map((m) => (
              <div key={m.label} className="card text-center">
                <div className="text-3xl mb-2">{m.icon}</div>
                <p className="text-sm text-slate-500">{m.label}</p>
                <p className={`text-2xl font-bold mt-1 ${m.color}`}>{m.value}</p>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Telemetry Details</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <Detail label="Aircraft ID" value={telemetry?.aircraft_id} />
              <Detail label="Fuel Level" value={`${telemetry?.fuel_level}%`} />
              <Detail label="Altitude" value={`${telemetry?.altitude?.toLocaleString()} ft`} />
              <Detail label="Speed" value={`${telemetry?.speed} km/h`} />
              <Detail label="Engine Health" value={telemetry?.engine_health} />
              <Detail label="Temperature" value={`${telemetry?.temperature}°C`} />
              <Detail label="Signal Strength" value={`${telemetry?.signal_strength}%`} />
              <Detail label="Battery Status" value={`${telemetry?.battery_status}%`} />
              <Detail label="Last Updated" value={telemetry?.timestamp} />
            </div>
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-800">
              Note: Telemetry values are simulated for academic demonstration. Altitude range: 25,000–42,000 ft. Speed range: 650–900 km/h.
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-slate-500">{label}</p>
      <p className="font-medium">{value || '-'}</p>
    </div>
  );
}
