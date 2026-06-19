import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import DashboardCharts from '../components/DashboardCharts';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getDashboard(), api.getSystemHealth()])
      .then(([dash, healthData]) => {
        setDashboard(dash);
        setHealth(healthData);
      })
      .catch((err) => setError(err.message));
  }, []);

  const formatKg = (value) => `${Number(value || 0).toLocaleString()} KG`;

  return (
    <div>
      <h2 className="text-3xl font-bold text-aerotitan-900 mb-2">Cargo Management Dashboard</h2>
      <p className="text-slate-600 mb-8">AeroTitan Logistics — Global Autonomous Air Cargo Network</p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Shipments" value={dashboard?.total_shipments ?? '—'} color="blue" />
        <StatCard title="Delivered Shipments" value={dashboard?.delivered_shipments ?? '—'} color="green" />
        <StatCard title="Pending Shipments" value={dashboard?.pending_shipments ?? '—'} color="yellow" />
        <StatCard title="In Transit Shipments" value={dashboard?.in_transit_shipments ?? '—'} color="blue" />
        <StatCard title="Active Aircraft" value={dashboard?.active_aircraft ?? '—'} color="green" />
        <StatCard title="Aircraft Under Maintenance" value={dashboard?.aircraft_under_maintenance ?? '—'} color="yellow" />
        <StatCard title="Flights Today" value={dashboard?.flights_today ?? '—'} color="blue" />
        <StatCard title="System Uptime" value={dashboard ? `${dashboard.system_uptime}%` : '—'} color="green" />
        <StatCard title="Total Cargo Weight" value={dashboard ? formatKg(dashboard.total_cargo_weight) : '—'} color="blue" />
        <StatCard title="Average Cargo Weight" value={dashboard ? formatKg(dashboard.average_cargo_weight) : '—'} color="blue" />
        <StatCard title="Heaviest Shipment" value={dashboard ? formatKg(dashboard.heaviest_shipment) : '—'} color="purple" />
        <StatCard title="Cargo Delivered Today" value={dashboard ? formatKg(dashboard.cargo_delivered_today) : '—'} color="green" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <StatCard
          title="Backend Status"
          value={health?.backend_status || 'Loading...'}
          color={health?.backend_status === 'healthy' ? 'green' : 'red'}
        />
        <StatCard
          title="Database Status"
          value={health?.database_status || 'Loading...'}
          color={health?.database_status === 'healthy' ? 'green' : 'red'}
        />
      </div>

      {dashboard && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-aerotitan-900 mb-4">Analytics</h3>
          <DashboardCharts data={dashboard} />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ModuleCard
          title="Shipment Management"
          description="View and manage 20+ global cargo shipments with live weight tracking."
          link="/shipments"
        />
        <ModuleCard
          title="Aircraft Management"
          description="Manage the autonomous aircraft fleet across Active, Maintenance, and Offline states."
          link="/aircraft"
        />
        <ModuleCard
          title="Telemetry Dashboard"
          description="Monitor fuel, altitude, speed, engine health, and signal metrics."
          link="/telemetry"
        />
        <ModuleCard
          title="System Health"
          description="View backend, database, and Kubernetes pod status."
          link="/health"
        />
      </div>
    </div>
  );
}

function StatCard({ title, value, color }) {
  const colors = {
    blue: 'border-l-blue-500',
    green: 'border-l-green-500',
    red: 'border-l-red-500',
    yellow: 'border-l-yellow-500',
    purple: 'border-l-purple-500',
  };
  return (
    <div className={`card border-l-4 ${colors[color] || colors.blue}`}>
      <p className="text-sm text-slate-500">{title}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}

function ModuleCard({ title, description, link }) {
  return (
    <Link to={link} className="card hover:shadow-lg transition-shadow block">
      <h3 className="text-lg font-semibold text-aerotitan-800 mb-2">{title}</h3>
      <p className="text-slate-600 text-sm">{description}</p>
      <span className="inline-block mt-4 text-aerotitan-600 text-sm font-medium">Open →</span>
    </Link>
  );
}
