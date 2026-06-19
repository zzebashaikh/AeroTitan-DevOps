const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  health: () => request('/api/health'),
  login: (username) => request('/api/login', { method: 'POST', body: JSON.stringify({ username }) }),
  getShipments: () => request('/api/shipments'),
  getShipment: (id) => request(`/api/shipments/${id}`),
  createShipment: (data) => request('/api/shipments', { method: 'POST', body: JSON.stringify(data) }),
  updateShipment: (id, data) => request(`/api/shipments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteShipment: (id) => request(`/api/shipments/${id}`, { method: 'DELETE' }),
  getAircraft: () => request('/api/aircraft'),
  getAircraftById: (id) => request(`/api/aircraft/${id}`),
  createAircraft: (data) => request('/api/aircraft', { method: 'POST', body: JSON.stringify(data) }),
  updateAircraft: (id, data) => request(`/api/aircraft/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAircraft: (id) => request(`/api/aircraft/${id}`, { method: 'DELETE' }),
  getTelemetry: (aircraftId) => request(`/api/telemetry?aircraft_id=${aircraftId || 'AC-001'}`),
  getAllTelemetry: () => request('/api/telemetry'),
  getSystemHealth: () => request('/api/system-health'),
  getDashboard: () => request('/api/dashboard'),
};
