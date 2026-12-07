import { useEffect, useState } from 'react';
import { LayoutDashboard, Users, Building2, Droplets, Package, ClipboardList, UserCog, User, Plus } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import toast from 'react-hot-toast';

const sidebar = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/donors', label: 'Donors', icon: Users },
  { path: '/admin/hospitals', label: 'Hospitals', icon: Building2 },
  { path: '/admin/requests', label: 'Blood Requests', icon: Droplets },
  { path: '/admin/inventory', label: 'Blood Inventory', icon: Package },
  { path: '/admin/donations', label: 'Donation Records', icon: ClipboardList },
  { path: '/admin/users', label: 'Users', icon: UserCog },
  { path: '/admin/profile', label: 'Profile', icon: User }
];

export default function AdminDonations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    donor_id: '', blood_group: 'O+', units_donated: 1,
    donation_date: new Date().toISOString().slice(0, 10),
    hospital_id: '', blood_request_id: '', status: 'scheduled', notes: ''
  });

  const fetchDonations = () => {
    setLoading(true);
    api.get('/donations')
      .then((res) => setDonations(res.data.data))
      .catch(() => toast.error('Failed to load donations'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDonations(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/donations', {
        ...form,
        donor_id: parseInt(form.donor_id),
        hospital_id: form.hospital_id ? parseInt(form.hospital_id) : null,
        blood_request_id: form.blood_request_id ? parseInt(form.blood_request_id) : null,
        units_donated: parseInt(form.units_donated)
      });
      toast.success('Donation created');
      setShowForm(false);
      fetchDonations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    }
  };

  const markCompleted = async (id) => {
    try {
      await api.put(`/donations/${id}`, { status: 'completed' });
      toast.success('Marked as completed');
      fetchDonations();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="Donation Records">
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600 text-sm">Manage all donation records</p>
        <button className="btn-amber text-sm" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} /> New Donation
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h3 className="font-heading font-semibold mb-4">Create Donation Record</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Donor ID *</label>
              <input className="input-field" value={form.donor_id} onChange={(e) => setForm({ ...form, donor_id: e.target.value })} required />
            </div>
            <div>
              <label className="label">Blood Group *</label>
              <select className="input-field" value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })}>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Units</label>
              <input type="number" min={1} className="input-field" value={form.units_donated} onChange={(e) => setForm({ ...form, units_donated: e.target.value })} />
            </div>
            <div>
              <label className="label">Donation Date *</label>
              <input type="date" className="input-field" value={form.donation_date} onChange={(e) => setForm({ ...form, donation_date: e.target.value })} required />
            </div>
            <div>
              <label className="label">Hospital ID</label>
              <input className="input-field" value={form.hospital_id} onChange={(e) => setForm({ ...form, hospital_id: e.target.value })} />
            </div>
            <div>
              <label className="label">Request ID</label>
              <input className="input-field" value={form.blood_request_id} onChange={(e) => setForm({ ...form, blood_request_id: e.target.value })} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label">Notes</label>
              <input className="input-field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div className="md:col-span-3 flex gap-3">
              <button type="submit" className="btn-primary">Create</button>
              <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Donor</th>
              <th className="px-4 py-3 font-medium">Blood</th>
              <th className="px-4 py-3 font-medium">Units</th>
              <th className="px-4 py-3 font-medium">Hospital</th>
              <th className="px-4 py-3 font-medium">Request ID</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : donations.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No donations found</td></tr>
            ) : (
              donations.map((d) => (
                <tr key={d.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{d.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{d.donor?.full_name || '-'}</p>
                    <p className="text-xs text-gray-500">ID: {d.donor_id}</p>
                  </td>
                  <td className="px-4 py-3"><span className="badge badge-verified">{d.blood_group}</span></td>
                  <td className="px-4 py-3">{d.units_donated}</td>
                  <td className="px-4 py-3">
                    {d.hospital?.hospital_name || '-'}
                    {d.hospital_id && <p className="text-xs text-gray-500">ID: {d.hospital_id}</p>}
                  </td>
                  <td className="px-4 py-3">{d.blood_request_id || '-'}</td>
                  <td className="px-4 py-3">{d.donation_date}</td>
                  <td className="px-4 py-3"><span className={`badge badge-${d.status === 'completed' ? 'fulfilled' : d.status === 'cancelled' ? 'cancelled' : 'pending'}`}>{d.status}</span></td>
                  <td className="px-4 py-3">
                    {d.status === 'scheduled' && (
                      <button className="text-xs text-teal-700 hover:underline" onClick={() => markCompleted(d.id)}>
                        Complete
                      </button>
                    )}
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
