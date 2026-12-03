import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, User, PlusCircle, ClipboardList, Package } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const sidebar = [
  { path: '/hospital', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/hospital/profile', label: 'My Profile', icon: User },
  { path: '/hospital/create-request', label: 'Create Request', icon: PlusCircle },
  { path: '/hospital/requests', label: 'My Requests', icon: ClipboardList },
  { path: '/hospital/inventory', label: 'Blood Inventory', icon: Package }
];

const STATUS_STYLE = {
  verified: 'bg-green-100 text-green-800 border-green-300',
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  rejected: 'bg-red-100 text-red-800 border-red-300'
};

const STATUS_INFO = {
  verified: 'Your hospital is verified by the admin. You can create blood requests and manage your inventory.',
  pending: 'Your hospital is waiting for admin verification. You cannot create blood requests until the admin verifies it.',
  rejected: 'Your hospital registration was rejected by the admin. Please contact the administrator.'
};

export default function HospitalDashboard() {
  const { profile, fetchMe } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStatusInfo, setShowStatusInfo] = useState(false);

  useEffect(() => {
    fetchMe();
    api.get('/hospitals/me/requests')
      .then((res) => setRequests(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    approved: requests.filter((r) => r.status === 'approved').length,
    fulfilled: requests.filter((r) => r.status === 'fulfilled').length
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="Hospital Dashboard">
      {profile?.verification_status === 'pending' && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
          Your hospital account is pending admin verification. You can still manage your profile, but creating blood requests requires verification.
        </div>
      )}
      {profile?.verification_status === 'rejected' && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
          Your hospital registration was rejected. Please contact the administrator.
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Requests', value: stats.total, to: '/hospital/requests', box: 'bg-teal-50', lbl: 'text-teal-600', val: 'text-teal-800' },
          { label: 'Pending', value: stats.pending, to: '/hospital/requests?status=pending', box: 'bg-yellow-50', lbl: 'text-yellow-600', val: 'text-yellow-800' },
          { label: 'Approved', value: stats.approved, to: '/hospital/requests?status=approved', box: 'bg-blue-50', lbl: 'text-blue-600', val: 'text-blue-800' },
          { label: 'Fulfilled', value: stats.fulfilled, to: '/hospital/requests?status=fulfilled', box: 'bg-green-50', lbl: 'text-green-600', val: 'text-green-800' }
        ].map((c) => (
          <Link
            key={c.label}
            to={c.to}
            title={`Open ${c.label}`}
            className={`card ${c.box} block cursor-pointer transition hover:shadow-md hover:-translate-y-0.5`}
          >
            <p className={`text-xs mb-1 ${c.lbl}`}>{c.label}</p>
            <p className={`text-2xl font-bold ${c.val}`}>{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="card">
        <h3 className="font-heading font-semibold mb-4">Hospital Info</h3>
        {profile ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <p><span className="text-gray-500">Name:</span> {profile.hospital_name}</p>
            <p><span className="text-gray-500">Contact:</span> {profile.contact_number}</p>
            <p><span className="text-gray-500">City:</span> {profile.city}, {profile.state}</p>
            <p>
              <span className="text-gray-500">Status:</span>{' '}
              <button
                type="button"
                onClick={() => setShowStatusInfo(!showStatusInfo)}
                title="Click to see what this status means"
                className={`text-xs font-medium rounded-full border px-3 py-1 cursor-pointer hover:shadow-sm ${STATUS_STYLE[profile.verification_status] || STATUS_STYLE.pending}`}
              >
                {profile.verification_status} ⓘ
              </button>
            </p>
            {showStatusInfo && (
              <div className="md:col-span-2 p-3 rounded-lg bg-gray-50 border border-gray-200 text-gray-700">
                <p className="mb-2">{STATUS_INFO[profile.verification_status] || STATUS_INFO.pending}</p>
                {profile.verification_status === 'verified' ? (
                  <Link to="/hospital/create-request" className="btn-amber text-sm !px-4 !py-2">Create Blood Request</Link>
                ) : (
                  <Link to="/hospital/profile" className="text-teal-700 font-medium hover:underline">Check my profile →</Link>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="text-gray-500">Loading...</p>
        )}
      </div>
    </DashboardLayout>
  );
}
