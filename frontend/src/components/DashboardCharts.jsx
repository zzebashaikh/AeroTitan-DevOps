import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const STATUS_COLORS = {
  Pending: '#eab308',
  'In Transit': '#3b82f6',
  Delivered: '#22c55e',
};

const AIRCRAFT_COLORS = {
  Active: '#22c55e',
  Maintenance: '#eab308',
  Offline: '#ef4444',
};

const PIE_COLORS = ['#3b82f6', '#22c55e', '#eab308', '#8b5cf6', '#f97316'];

function ChartCard({ title, children }) {
  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-aerotitan-800 mb-4">{title}</h3>
      <div className="h-64">{children}</div>
    </div>
  );
}

export default function DashboardCharts({ data }) {
  if (!data) return null;

  const statusData = Object.entries(data.shipments_by_status || {}).map(([name, value]) => ({
    name,
    value,
  }));

  const aircraftData = Object.entries(data.aircraft_by_status || {}).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartCard title="Shipments by Status">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={statusData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              label={({ name, value }) => `${name}: ${value}`}
            >
              {statusData.map((entry) => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || PIE_COLORS[0]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Aircraft Status Distribution">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={aircraftData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              label={({ name, value }) => `${name}: ${value}`}
            >
              {aircraftData.map((entry) => (
                <Cell key={entry.name} fill={AIRCRAFT_COLORS[entry.name] || PIE_COLORS[0]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Daily Cargo Volume (KG)">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.daily_cargo_volume || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => [`${v.toLocaleString()} KG`, 'Cargo']} />
            <Bar dataKey="weight" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Monthly Shipment Trend">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.monthly_shipment_trend || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Line type="monotone" dataKey="shipments" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Cargo Weight by Destination (KG)">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.cargo_weight_by_destination || []} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis dataKey="destination" type="category" width={90} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => [`${v.toLocaleString()} KG`, 'Weight']} />
            <Bar dataKey="weight" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Cargo Weight Distribution">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.cargo_weight_distribution || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="range" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="card lg:col-span-2">
        <h3 className="text-lg font-semibold text-aerotitan-800 mb-4">Aircraft Telemetry Overview</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-2 px-2">Aircraft</th>
                <th className="text-left py-2 px-2">Fuel</th>
                <th className="text-left py-2 px-2">Altitude</th>
                <th className="text-left py-2 px-2">Speed</th>
                <th className="text-left py-2 px-2">Engine</th>
                <th className="text-left py-2 px-2">Temp (°C)</th>
                <th className="text-left py-2 px-2">Signal</th>
                <th className="text-left py-2 px-2">Battery</th>
              </tr>
            </thead>
            <tbody>
              {(data.telemetry_overview || []).map((t) => (
                <tr key={t.aircraft_id} className="border-b border-slate-100">
                  <td className="py-2 px-2 font-medium">{t.aircraft_id}</td>
                  <td className="py-2 px-2">{t.fuel_level}%</td>
                  <td className="py-2 px-2">{t.altitude?.toLocaleString()} ft</td>
                  <td className="py-2 px-2">{t.speed} km/h</td>
                  <td className="py-2 px-2">
                    <EngineBadge status={t.engine_health} />
                  </td>
                  <td className="py-2 px-2">{t.temperature}°C</td>
                  <td className="py-2 px-2">{t.signal_strength}%</td>
                  <td className="py-2 px-2">{t.battery_status}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EngineBadge({ status }) {
  const colors = {
    Good: 'bg-green-100 text-green-800',
    Warning: 'bg-yellow-100 text-yellow-800',
    Critical: 'bg-red-100 text-red-800',
  };
  return (
    <span className={`status-badge ${colors[status] || 'bg-slate-100 text-slate-800'}`}>
      {status}
    </span>
  );
}
