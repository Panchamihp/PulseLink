import { useEffect, useState } from 'react';
import { LayoutDashboard, User, PlusCircle, ClipboardList, Package } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import toast from 'react-hot-toast';

const sidebar = [
  { path: '/hospital', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/hospital/profile', label: 'My Profile', icon: User },
  { path: '/hospital/create-request', label: 'Create Request', icon: PlusCircle },
  { path: '/hospital/requests', label: 'My Requests', icon: ClipboardList },
  { path: '/hospital/inventory', label: 'Blood Inventory', icon: Package }
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function HospitalInventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [group, setGroup] = useState('O+');
  const [units, setUnits] = useState('0');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const currentUnits = (g) => inventory.find((i) => i.blood_group === g)?.available_units ?? 0;
  const current = currentUnits(group);

  const fetchInventory = () => {
    setLoading(true);
    return api.get('/hospitals/me/inventory')
      .then((res) => setInventory(res.data.data))
      .catch(() => toast.error('Failed to load inventory'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchInventory(); }, []);

  // Fill the box with the stock already saved for the chosen blood group
  // (runs when the group changes or the saved stock is reloaded)
  useEffect(() => {
    setUnits(String(currentUnits(group)));
    setError('');
  }, [group, inventory]);

  const validate = () => {
    if (units === '') return 'Please enter the number of units.';
    const n = Number(units);
    if (!Number.isInteger(n)) return 'Units must be a whole number.';
    if (n < 0) return 'Units cannot be negative.';
    if (n > 9999) return 'Units cannot be more than 9999.';
    if (n === current) return `No change: ${group} already has ${current} units.`;
    return '';
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const msg = validate();
    setError(msg);
    if (msg) return;

    const n = Number(units);
    setSaving(true);
    try {
      await api.post('/inventory', { blood_group: group, available_units: n });
      toast.success(`${group} stock updated: ${current} → ${n} units`);
      await fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update inventory');
    } finally {
      setSaving(false);
    }
  };

  const diff = units !== '' && Number.isInteger(Number(units)) ? Number(units) - current : null;

  return (
    <DashboardLayout sidebarItems={sidebar} title="Blood Inventory">
      <div className="card mb-6 max-w-md">
        <h3 className="font-heading font-semibold mb-1">Update Inventory</h3>
        <p className="text-xs text-gray-500 mb-4">
          Choose a blood group. Its current stock is filled in, so change the number and click Update.
        </p>
        <form onSubmit={handleUpdate} noValidate className="flex flex-col sm:flex-row gap-3">
          <select className="input-field" value={group} onChange={(e) => setGroup(e.target.value)}>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <input
            type="number"
            min={0}
            className={`input-field ${error ? 'border-red-500 focus:ring-red-400' : ''}`}
            value={units}
            onChange={(e) => { setUnits(e.target.value); setError(''); }}
          />
          <button type="submit" className="btn-primary whitespace-nowrap" disabled={saving}>
            {saving ? 'Saving...' : 'Update Units'}
          </button>
        </form>

        {error ? (
          <p className="text-xs text-red-600 mt-2">⚠ {error}</p>
        ) : (
          <p className="text-sm text-gray-600 mt-3">
            Current stock of <span className="font-semibold">{group}</span>: {current} units
            {diff !== null && diff !== 0 && (
              <span className={`ml-2 font-medium ${diff > 0 ? 'text-green-600' : 'text-red-600'}`}>
                → new: {Number(units)} units ({diff > 0 ? '+' : ''}{diff})
              </span>
            )}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {BLOOD_GROUPS.map((g) => {
          const u = currentUnits(g);
          return (
            <button
              type="button"
              key={g}
              onClick={() => setGroup(g)}
              title={`Click to update ${g}`}
              className={`card text-center cursor-pointer transition hover:shadow-md ${u < 5 ? 'border-red-200' : ''} ${g === group ? 'ring-2 ring-teal-600' : ''}`}
            >
              <p className="font-bold text-teal-700 text-lg">{g}</p>
              <p className="text-2xl font-bold">{u}</p>
              <p className="text-xs text-gray-500">units</p>
            </button>
          );
        })}
      </div>

      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Blood Group</th>
              <th className="px-4 py-3 font-medium">Available Units</th>
              <th className="px-4 py-3 font-medium">Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : inventory.length === 0 ? (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-500">No inventory records. Add some above.</td></tr>
            ) : (
              inventory.map((item) => (
                <tr key={item.id} className="border-t border-gray-100">
                  <td className="px-4 py-3"><span className="badge badge-verified">{item.blood_group}</span></td>
                  <td className="px-4 py-3 font-medium">{item.available_units}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {item.last_updated ? new Date(item.last_updated).toLocaleString() : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
