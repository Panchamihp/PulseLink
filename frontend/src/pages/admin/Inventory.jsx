import { useEffect, useState } from 'react';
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

export default function AdminInventory() {
  const [inventory, setInventory] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/inventory')
      .then((res) => {
        setInventory(res.data.data);
        setSummary(res.data.summary || {});
      })
      .catch(() => toast.error('Failed to load inventory'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout sidebarItems={sidebar} title="Blood Inventory">
      <div className="grid grid-cols-4 md:grid-cols-8 gap-3 mb-8">
        {Object.entries(summary).map(([g, u]) => (
          <div key={g} className={`card text-center ${u < 5 ? 'border-red-200 bg-red-50' : ''}`}>
            <p className="font-bold text-teal-700">{g}</p>
            <p className="text-sm">{u} units</p>
            {u < 5 && <p className="text-xs text-red-600 mt-1">Low</p>}
          </div>
        ))}
      </div>

      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Hospital</th>
              <th className="px-4 py-3 font-medium">Blood Group</th>
              <th className="px-4 py-3 font-medium">Units</th>
              <th className="px-4 py-3 font-medium">Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : inventory.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No inventory records</td></tr>
            ) : (
              inventory.map((item) => (
                <tr key={item.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{item.id}</td>
                  <td className="px-4 py-3">{item.hospital?.hospital_name || '-'}</td>
                  <td className="px-4 py-3"><span className="badge badge-verified">{item.blood_group}</span></td>
                  <td className="px-4 py-3 font-medium">{item.available_units}</td>
                  <td className="px-4 py-3 text-gray-500">{item.last_updated ? new Date(item.last_updated).toLocaleDateString() : '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
