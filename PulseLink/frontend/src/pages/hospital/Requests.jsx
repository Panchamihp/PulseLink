import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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

const STATUSES = ['pending', 'approved', 'in_progress', 'fulfilled', 'cancelled'];

export default function HospitalRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || '';
  const visible = statusFilter ? requests.filter((r) => r.status === statusFilter) : requests;

  const fetchRequests = () => {
    setLoading(true);
    api.get('/hospitals/me/requests')
      .then((res) => setRequests(res.data.data))
      .catch(() => toast.error('Failed to load requests'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRequests(); }, []);

  const cancelRequest = async (id) => {
    if (!confirm('Cancel this request?')) return;
    try {
      await api.patch(`/requests/${id}/cancel`);
      toast.success('Request cancelled');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="My Blood Requests">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          className="input-field w-48"
          value={statusFilter}
          onChange={(e) => (e.target.value ? setSearchParams({ status: e.target.value }) : setSearchParams({}))}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <p className="text-sm text-gray-500">Showing {visible.length} of {requests.length} requests</p>
      </div>

      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Blood</th>
              <th className="px-4 py-3 font-medium">Units</th>
              <th className="px-4 py-3 font-medium">Priority</th>
              <th className="px-4 py-3 font-medium">Required</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : visible.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                {statusFilter ? `No ${statusFilter.replace('_', ' ')} requests.` : 'No requests yet. Create one!'}
              </td></tr>
            ) : (
              visible.map((r) => (
                <tr key={r.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{r.id}</td>
                  <td className="px-4 py-3"><span className="badge badge-verified">{r.blood_group}</span></td>
                  <td className="px-4 py-3">{r.units_required}</td>
                  <td className="px-4 py-3"><span className={`badge badge-${r.priority}`}>{r.priority}</span></td>
                  <td className="px-4 py-3">{r.required_date}</td>
                  <td className="px-4 py-3"><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  <td className="px-4 py-3">
                    {['pending', 'approved'].includes(r.status) && (
                      <button className="text-xs text-red-600 hover:underline" onClick={() => cancelRequest(r.id)}>
                        Cancel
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
