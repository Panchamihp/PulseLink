import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Users, Building2, Droplets, ClipboardList, Package, UserCog, User } from 'lucide-react';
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

// Full class names written out so Tailwind always includes them
const STATUS_STYLE = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  approved: 'bg-blue-100 text-blue-800 border-blue-300',
  in_progress: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  fulfilled: 'bg-green-100 text-green-800 border-green-300',
  cancelled: 'bg-red-100 text-red-800 border-red-300'
};

const label = (s) => s.replace('_', ' ');

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = () =>
    api.get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));

  useEffect(() => { fetchData(); }, []);

  const changeRequestStatus = async (r, newStatus) => {
    if (newStatus === r.status) return;
    try {
      await api.patch(`/requests/${r.id}/status`, { status: newStatus });
      toast.success(`Request #${r.id} marked as ${label(newStatus)}`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update request status');
    }
  };

  const toggleDonorAvailability = async (d) => {
    try {
      await api.patch(`/donors/${d.id}/status`, { is_available: !d.is_available });
      toast.success(`${d.full_name} is now ${!d.is_available ? 'Available' : 'Unavailable'}`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update availability');
    }
  };

  const stats = data?.stats || {};
  const cards = [
    { label: 'Total Donors', value: stats.totalDonors, color: 'bg-teal-50 text-teal-700', to: '/admin/donors' },
    { label: 'Total Hospitals', value: stats.totalHospitals, color: 'bg-blue-50 text-blue-700', to: '/admin/hospitals' },
    { label: 'Blood Requests', value: stats.totalRequests, color: 'bg-amber-50 text-amber-700', to: '/admin/requests' },
    { label: 'Pending Requests', value: stats.pendingRequests, color: 'bg-yellow-50 text-yellow-700', to: '/admin/requests?status=pending' },
    { label: 'Fulfilled', value: stats.fulfilledRequests, color: 'bg-green-50 text-green-700', to: '/admin/requests?status=fulfilled' },
    { label: 'Donations', value: stats.totalDonations, color: 'bg-purple-50 text-purple-700', to: '/admin/donations' }
  ];

  return (
    <DashboardLayout sidebarItems={sidebar} title="Admin Dashboard">
      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {cards.map((c) => (
              <Link
                key={c.label}
                to={c.to}
                title={`Open ${c.label}`}
                className={`card ${c.color} block cursor-pointer transition hover:shadow-md hover:-translate-y-0.5`}
              >
                <p className="text-2xl font-bold">{c.value ?? 0}</p>
                <p className="text-xs mt-1 opacity-80">{c.label}</p>
              </Link>
            ))}
          </div>

          {/* Inventory Summary */}
          <div className="card mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-heading font-semibold">Blood Inventory Summary</h3>
              <Link to="/admin/inventory" className="text-sm text-teal-700 hover:underline">View all →</Link>
            </div>
            <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
              {Object.entries(data?.inventorySummary || {}).map(([group, units]) => (
                <div key={group} className="text-center p-3 bg-mint-50 rounded-lg">
                  <p className="font-bold text-teal-700">{group}</p>
                  <p className="text-sm text-gray-600">{units} units</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Requests */}
            <div className="card">
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-heading font-semibold">Recent Blood Requests</h3>
                <Link to="/admin/requests" className="text-sm text-teal-700 hover:underline">View all →</Link>
              </div>
              <p className="text-xs text-gray-500 mb-4">Click a status to change it.</p>
              {data?.recentRequests?.length ? (
                <div className="space-y-3">
                  {data.recentRequests.map((r) => (
                    <div key={r.id} className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                      <div>
                        <p className="font-medium">{r.hospital?.hospital_name || 'Hospital'}</p>
                        <p className="text-gray-500">{r.blood_group} · {r.units_required} units</p>
                      </div>
                      <select
                        value={r.status}
                        onChange={(e) => changeRequestStatus(r, e.target.value)}
                        title="Click to change status"
                        className={`text-xs font-medium rounded-full border px-3 py-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500 ${STATUS_STYLE[r.status] || 'bg-gray-100 text-gray-800 border-gray-300'}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{label(s)}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No recent requests</p>
              )}
            </div>

            {/* Recent Donors */}
            <div className="card">
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-heading font-semibold">Recent Donors</h3>
                <Link to="/admin/donors" className="text-sm text-teal-700 hover:underline">View all →</Link>
              </div>
              <p className="text-xs text-gray-500 mb-4">Click Available / Unavailable to change it.</p>
              {data?.recentDonors?.length ? (
                <div className="space-y-3">
                  {data.recentDonors.map((d) => (
                    <div key={d.id} className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                      <div>
                        <p className="font-medium">{d.full_name}</p>
                        <p className="text-gray-500">{d.blood_group} · {d.city}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleDonorAvailability(d)}
                        title="Click to change availability"
                        className={`text-xs font-medium rounded-full border px-3 py-1 cursor-pointer transition ${
                          d.is_available
                            ? 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200'
                            : 'bg-red-100 text-red-800 border-red-300 hover:bg-red-200'
                        }`}
                      >
                        {d.is_available ? 'Available' : 'Unavailable'}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No recent donors</p>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
