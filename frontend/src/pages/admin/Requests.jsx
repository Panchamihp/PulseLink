import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutDashboard, Users, Building2, Droplets, Package, ClipboardList, UserCog, User } from 'lucide-react';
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

const STATUSES = ['pending', 'approved', 'in_progress', 'fulfilled', 'cancelled'];

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState(searchParams.get('status') || '');

  const fetchRequests = (statusValue = status) => {
    setLoading(true);
    const params = {};
    if (statusValue) params.status = statusValue;
    api.get('/requests', { params })
      .then((res) => setRequests(res.data.data))
      .catch(() => toast.error('Failed to load requests'))
      .finally(() => setLoading(false));
  };

  // runs on first load and whenever the URL filter changes (e.g. ?status=pending)
  useEffect(() => {
    const s = searchParams.get('status') || '';
    setStatus(s);
    fetchRequests(s);
  }, [searchParams]);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/requests/${id}/status`, { status: newStatus });
      toast.success(`Request marked as ${newStatus}`);
      fetchRequests();
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="Blood Requests">
      <div className="flex gap-3 mb-6">
        <select className="input-field w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn-primary" onClick={() => fetchRequests()}>Filter</button>
      </div>

      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Hospital</th>
              <th className="px-4 py-3 font-medium">Blood</th>
              <th className="px-4 py-3 font-medium">Units</th>
              <th className="px-4 py-3 font-medium">Priority</th>
              <th className="px-4 py-3 font-medium">Required</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : requests.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No requests found</td></tr>
            ) : (
              requests.map((r) => (
                <tr key={r.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">{r.id}</td>
                  <td className="px-4 py-3 font-medium">{r.hospital?.hospital_name || '-'}</td>
                  <td className="px-4 py-3"><span className="badge badge-verified">{r.blood_group}</span></td>
                  <td className="px-4 py-3">{r.units_required}</td>
                  <td className="px-4 py-3"><span className={`badge badge-${r.priority}`}>{r.priority}</span></td>
                  <td className="px-4 py-3">{r.required_date}</td>
                  <td className="px-4 py-3"><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  <td className="px-4 py-3">
                    <select
                      className="text-xs border rounded px-2 py-1"
                      value={r.status}
                      onChange={(e) => updateStatus(r.id, e.target.value)}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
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
