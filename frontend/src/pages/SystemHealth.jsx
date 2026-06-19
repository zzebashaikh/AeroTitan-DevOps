import { useEffect, useState } from 'react';
import { api } from '../api';

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadHealth = () => {
    setLoading(true);
    api.getSystemHealth()
      .then(setHealth)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadHealth();
    const interval = setInterval(loadHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !health) {
    return <p className="text-slate-500">Loading system health...</p>;
  }

  const statusBadge = (status) => {
    const isHealthy = status === 'healthy' || status === 'Running';
    return (
      <span className={`status-badge ${isHealthy ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
        {status}
      </span>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-aerotitan-900">System Health Dashboard</h2>
          <p className="text-slate-600 mt-1">Real-time platform health monitoring</p>
        </div>
        <button className="btn-primary" onClick={loadHealth}>Refresh</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <HealthCard title="Backend Status" status={health?.backend_status} />
        <HealthCard title="Database Status" status={health?.database_status} />
        <StatCard title="Total Shipments" value={health?.total_shipments ?? 0} />
        <StatCard title="Total Aircraft" value={health?.total_aircraft ?? 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Resource Usage</h3>
          <div className="space-y-4">
            <ProgressBar label="CPU Usage" value={health?.cpu_usage ?? 0} />
            <ProgressBar label="Memory Usage" value={health?.memory_usage ?? 0} />
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Kubernetes Pod Status</h3>
          <div className="space-y-3">
            {health?.kubernetes_pods &&
              Object.entries(health.kubernetes_pods).map(([name, pod]) => (
                <div key={name} className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="font-medium capitalize">{name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-500">{pod.replicas} replica(s)</span>
                    {statusBadge(pod.status)}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HealthCard({ title, status }) {
  const isHealthy = status === 'healthy';
  return (
    <div className={`card border-l-4 ${isHealthy ? 'border-l-green-500' : 'border-l-red-500'}`}>
      <p className="text-sm text-slate-500">{title}</p>
      <p className={`text-2xl font-bold mt-1 capitalize ${isHealthy ? 'text-green-600' : 'text-red-600'}`}>
        {status || 'Unknown'}
      </p>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="card border-l-4 border-l-blue-500">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function ProgressBar({ label, value }) {
  const color = value > 80 ? 'bg-red-500' : value > 60 ? 'bg-yellow-500' : 'bg-green-500';
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="font-medium">{value?.toFixed(1)}%</span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-3">
        <div className={`${color} h-3 rounded-full transition-all`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  );
}
