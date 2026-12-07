import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export default function HospitalCreateRequest() {
  const [form, setForm] = useState({
    blood_group: '', units_required: 1, required_date: '',
    priority: 'medium', reason: '', notes: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.blood_group || !form.units_required || !form.required_date) {
      toast.error('Please fill required fields');
      return;
    }
    setLoading(true);
    try {
      await api.post('/requests', form);
      toast.success('Blood request created successfully');
      navigate('/hospital/requests');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="Create Blood Request">
      <div className="card max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Blood Group *</label>
            <select className="input-field" value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })} required>
              <option value="">Select</option>
              {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Units Required *</label>
            <input type="number" min={1} className="input-field" value={form.units_required} onChange={(e) => setForm({ ...form, units_required: e.target.value })} required />
          </div>
          <div>
            <label className="label">Required Date *</label>
            <input type="date" className="input-field" value={form.required_date} onChange={(e) => setForm({ ...form, required_date: e.target.value })} required />
          </div>
          <div>
            <label className="label">Priority</label>
            <select className="input-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="label">Reason</label>
            <input className="input-field" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <button type="submit" className="btn-amber w-full" disabled={loading}>
            {loading ? 'Creating...' : 'Submit Blood Request'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
