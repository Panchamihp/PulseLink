import { useEffect, useState } from 'react';
import { LayoutDashboard, User, History, Droplets } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import toast from 'react-hot-toast';

const sidebar = [
  { path: '/donor', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/donor/profile', label: 'My Profile', icon: User },
  { path: '/donor/history', label: 'Donation History', icon: History },
  { path: '/donor/requests', label: 'Blood Requests', icon: Droplets }
];

export default function DonorHistory() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/donors/me/donations')
      .then((res) => setDonations(res.data.data))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout sidebarItems={sidebar} title="Donation History">
      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Blood Group</th>
              <th className="px-4 py-3 font-medium">Units</th>
              <th className="px-4 py-3 font-medium">Hospital</th>
              <th className="px-4 py-3 font-medium">Request ID</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : donations.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No donation records yet</td></tr>
            ) : (
              donations.map((d) => (
                <tr key={d.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{d.id}</td>
                  <td className="px-4 py-3">{d.donation_date}</td>
                  <td className="px-4 py-3"><span className="badge badge-verified">{d.blood_group}</span></td>
                  <td className="px-4 py-3">{d.units_donated}</td>
                  <td className="px-4 py-3">{d.hospital?.hospital_name || '-'}</td>
                  <td className="px-4 py-3">{d.blood_request_id || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`badge badge-${d.status === 'completed' ? 'fulfilled' : d.status === 'cancelled' ? 'cancelled' : 'pending'}`}>
                      {d.status}
                    </span>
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
