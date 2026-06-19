import { useEffect, useState } from 'react';
import { api } from '../api';

const STATUS_OPTIONS = ['Pending', 'In Transit', 'Delivered'];

const emptyForm = {
  shipment_id: '',
  origin: '',
  destination: '',
  weight: '',
  status: 'Pending',
};

export default function Shipments() {
  const [shipments, setShipments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadShipments = () => {
    setLoading(true);
    api.getShipments()
      .then(setShipments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadShipments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, weight: parseFloat(form.weight) };
      if (editingId) {
        await api.updateShipment(editingId, payload);
      } else {
        await api.createShipment(payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      loadShipments();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (shipment) => {
    setEditingId(shipment.id);
    setForm({
      shipment_id: shipment.shipment_id,
      origin: shipment.origin,
      destination: shipment.destination,
      weight: (shipment.cargo_weight ?? shipment.weight).toString(),
      status: shipment.status,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this shipment?')) return;
    try {
      await api.deleteShipment(id);
      loadShipments();
    } catch (err) {
      setError(err.message);
    }
  };

  const statusColor = (status) => {
    const map = {
      Pending: 'bg-yellow-100 text-yellow-800',
      'In Transit': 'bg-blue-100 text-blue-800',
      Delivered: 'bg-green-100 text-green-800',
    };
    return map[status] || 'bg-slate-100 text-slate-800';
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-aerotitan-900 mb-6">Shipment Management</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1">
          <h3 className="text-lg font-semibold mb-4">
            {editingId ? 'Edit Shipment' : 'Create Shipment'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Shipment ID</label>
              <input
                className="input-field"
                value={form.shipment_id}
                onChange={(e) => setForm({ ...form, shipment_id: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Origin Airport</label>
              <input
                className="input-field"
                value={form.origin}
                onChange={(e) => setForm({ ...form, origin: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Destination Airport</label>
              <input
                className="input-field"
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cargo Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                className="input-field"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update' : 'Create'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => { setEditingId(null); setForm(emptyForm); }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">All Shipments</h3>
          {loading ? (
            <p className="text-slate-500">Loading...</p>
          ) : shipments.length === 0 ? (
            <p className="text-slate-500">No shipments found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-2 px-2">ID</th>
                    <th className="text-left py-2 px-2">Origin</th>
                    <th className="text-left py-2 px-2">Destination</th>
                    <th className="text-left py-2 px-2">Cargo Weight</th>
                    <th className="text-left py-2 px-2">Status</th>
                    <th className="text-left py-2 px-2">Created</th>
                    <th className="text-left py-2 px-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shipments.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-2 px-2 font-medium">{s.shipment_id}</td>
                      <td className="py-2 px-2">{s.origin}</td>
                      <td className="py-2 px-2">{s.destination}</td>
                      <td className="py-2 px-2">{(s.cargo_weight ?? s.weight).toLocaleString()} KG</td>
                      <td className="py-2 px-2">
                        <span className={`status-badge ${statusColor(s.status)}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-slate-500">{s.created_date || '—'}</td>
                      <td className="py-2 px-2">
                        <button className="text-aerotitan-600 hover:underline mr-3" onClick={() => handleEdit(s)}>
                          Edit
                        </button>
                        <button className="btn-danger" onClick={() => handleDelete(s.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
