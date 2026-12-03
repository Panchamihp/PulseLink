import { useEffect, useState } from 'react';
import { LayoutDashboard, Users, Building2, Droplets, Package, ClipboardList, UserCog, User, Search } from 'lucide-react';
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

export default function AdminHospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const fetchHospitals = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (status) params.verification_status = status;
    api.get('/hospitals', { params })
      .then((res) => setHospitals(res.data.data))
      .catch(() => toast.error('Failed to load hospitals'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchHospitals(); }, []);

  const updateStatus = async (id, verification_status) => {
    try {
      await api.patch(`/hospitals/${id}/verify`, { verification_status });
      toast.success(`Hospital ${verification_status}`);
      fetchHospitals();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="Hospital Management">
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            className="input-field pl-10"
            placeholder="Search hospitals..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchHospitals()}
          />
        </div>
        <select className="input-field w-full sm:w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
        <button className="btn-primary" onClick={fetchHospitals}>Search</button>
      </div>

      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Hospital</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">City</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : hospitals.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No hospitals found</td></tr>
            ) : (
              hospitals.map((h) => (
                <tr key={h.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">{h.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{h.hospital_name}</p>
                    <p className="text-xs text-gray-500">{h.user?.email}</p>
                  </td>
                  <td className="px-4 py-3">{h.contact_number}</td>
                  <td className="px-4 py-3">{h.city}</td>
                  <td className="px-4 py-3">
                    <span className={`badge badge-${h.verification_status === 'verified' ? 'verified' : h.verification_status === 'rejected' ? 'rejected' : 'pending'}`}>
                      {h.verification_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    {h.verification_status !== 'verified' && (
                      <button className="text-xs text-green-700 hover:underline" onClick={() => updateStatus(h.id, 'verified')}>
                        Approve
                      </button>
                    )}
                    {h.verification_status !== 'rejected' && (
                      <button className="text-xs text-red-600 hover:underline" onClick={() => updateStatus(h.id, 'rejected')}>
                        Reject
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
