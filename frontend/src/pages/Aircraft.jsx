import { useEffect, useState } from 'react';
import { api } from '../api';

const STATUS_OPTIONS = ['Active', 'Maintenance', 'Offline'];

const emptyForm = {
  aircraft_id: '',
  aircraft_name: '',
  status: 'Active',
};

export default function AircraftPage() {
  const [aircraft, setAircraft] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAircraft = () => {
    setLoading(true);
    api.getAircraft()
      .then(setAircraft)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAircraft();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.updateAircraft(editingId, form);
      } else {
        await api.createAircraft(form);
      }
      setForm(emptyForm);
      setEditingId(null);
      loadAircraft();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      aircraft_id: item.aircraft_id,
      aircraft_name: item.aircraft_name,
      status: item.status,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this aircraft?')) return;
    try {
      await api.deleteAircraft(id);
      loadAircraft();
    } catch (err) {
      setError(err.message);
    }
  };

  const statusColor = (status) => {
    const map = {
      Active: 'bg-green-100 text-green-800',
      Maintenance: 'bg-yellow-100 text-yellow-800',
      Offline: 'bg-red-100 text-red-800',
    };
    return map[status] || 'bg-slate-100 text-slate-800';
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-aerotitan-900 mb-6">Aircraft Management</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1">
          <h3 className="text-lg font-semibold mb-4">
            {editingId ? 'Edit Aircraft' : 'Create Aircraft'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Aircraft ID</label>
              <input
                className="input-field"
                value={form.aircraft_id}
                onChange={(e) => setForm({ ...form, aircraft_id: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Aircraft Name</label>
              <input
                className="input-field"
                value={form.aircraft_name}
                onChange={(e) => setForm({ ...form, aircraft_name: e.target.value })}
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
          <h3 className="text-lg font-semibold mb-4">Fleet Overview</h3>
          {loading ? (
            <p className="text-slate-500">Loading...</p>
          ) : aircraft.length === 0 ? (
            <p className="text-slate-500">No aircraft found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-2 px-2">ID</th>
                    <th className="text-left py-2 px-2">Name</th>
                    <th className="text-left py-2 px-2">Status</th>
                    <th className="text-left py-2 px-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {aircraft.map((a) => (
                    <tr key={a.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-2 px-2 font-medium">{a.aircraft_id}</td>
                      <td className="py-2 px-2">{a.aircraft_name}</td>
                      <td className="py-2 px-2">
                        <span className={`status-badge ${statusColor(a.status)}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="py-2 px-2">
                        <button className="text-aerotitan-600 hover:underline mr-3" onClick={() => handleEdit(a)}>
                          Edit
                        </button>
                        <button className="btn-danger" onClick={() => handleDelete(a.id)}>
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
