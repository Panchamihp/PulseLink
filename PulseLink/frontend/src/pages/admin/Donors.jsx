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

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function AdminDonors() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');

  const fetchDonors = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (bloodGroup) params.blood_group = bloodGroup;
    api.get('/donors', { params })
      .then((res) => setDonors(res.data.data))
      .catch(() => toast.error('Failed to load donors'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDonors(); }, []);

  const toggleVerify = async (id, current) => {
    try {
      await api.patch(`/donors/${id}/status`, { is_verified: !current });
      toast.success('Donor status updated');
      fetchDonors();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="Donor Management">
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            className="input-field pl-10"
            placeholder="Search by name, phone, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchDonors()}
          />
        </div>
        <select className="input-field w-full sm:w-40" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
          <option value="">All Groups</option>
          {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <button className="btn-primary" onClick={fetchDonors}>Search</button>
      </div>

      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Blood</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">City</th>
              <th className="px-4 py-3 font-medium">Available</th>
              <th className="px-4 py-3 font-medium">Verified</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : donors.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No donors found</td></tr>
            ) : (
              donors.map((d) => (
                <tr key={d.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">{d.id}</td>
                  <td className="px-4 py-3 font-medium">{d.full_name}</td>
                  <td className="px-4 py-3"><span className="badge badge-verified">{d.blood_group}</span></td>
                  <td className="px-4 py-3">{d.phone}</td>
                  <td className="px-4 py-3">{d.city}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${d.is_available ? 'badge-verified' : 'badge-cancelled'}`}>
                      {d.is_available ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${d.is_verified ? 'badge-verified' : 'badge-pending'}`}>
                      {d.is_verified ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      className="text-xs text-teal-700 hover:underline"
                      onClick={() => toggleVerify(d.id, d.is_verified)}
                    >
                      {d.is_verified ? 'Unverify' : 'Verify'}
                    </button>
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
