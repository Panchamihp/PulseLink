
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, User, History, Droplets } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import DonateButton from '../../components/DonateButton';

const sidebar = [
  { path: '/donor', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/donor/profile', label: 'My Profile', icon: User },
  { path: '/donor/history', label: 'Donation History', icon: History },
  { path: '/donor/requests', label: 'Blood Requests', icon: Droplets }
];

export default function DonorDashboard() {
  const { profile, fetchMe } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchMe();
    api.get('/donors/me/requests')
      .then((res) => setRequests(res.data.data))
      .catch(() => {});
    api.get('/donors/me/donations')
      .then((res) => setDonations(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleAvailability = async () => {
    try {
      await api.patch('/donors/me/availability', {
        is_available: !profile?.is_available
      });
      toast.success('Availability updated');
      fetchMe();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="Donor Dashboard">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card bg-teal-50">
          <p className="text-xs text-teal-600 mb-1">Blood Group</p>
          <p className="text-2xl font-bold text-teal-800">
            {profile?.blood_group || '-'}
          </p>
        </div>

        <div className="card bg-blue-50">
          <p className="text-xs text-blue-600 mb-1">Donations</p>
          <p className="text-2xl font-bold text-blue-800">
            {donations.length}
          </p>
        </div>

        <div className="card bg-amber-50">
          <p className="text-xs text-amber-600 mb-1">Availability</p>
          <p className="text-2xl font-bold text-amber-800">
            {profile?.is_available ? 'Yes' : 'No'}
          </p>
        </div>

        <div className="card bg-green-50">
          <p className="text-xs text-green-600 mb-1">Verified</p>
          <p className="text-2xl font-bold text-green-800">
            {profile?.is_verified ? 'Yes' : 'Pending'}
          </p>
        </div>
      </div>

      <div className="card mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-heading font-semibold">
            Blood Requests for {profile?.blood_group || 'your group'} (
            {requests.filter((r) => r.matches_my_group).length})
          </h3>
          <Link
            to="/donor/requests"
            className="text-sm text-teal-700 hover:underline"
          >
            View all →
          </Link>
        </div>

        {requests.filter((r) => r.matches_my_group).length === 0 ? (
          <p className="text-gray-500 text-sm">
            No open requests for your blood group right now.
          </p>
        ) : (
          <div className="space-y-3">
            {requests
              .filter((r) => r.matches_my_group)
              .slice(0, 3)
              .map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 text-sm border-b border-gray-50 pb-3"
                >
                  <div>
                    <p className="font-medium">
                       {r.hospital?.hospital_name || 'Hospital'}
                       {r.hospital?.contact_number && ` [${r.hospital.contact_number}]`}
                    </p>
                    <p className="text-gray-500">
                      {r.blood_group} · {r.units_required} unit(s) · needed by {r.required_date}
                    </p>
                    <span
                      className={`inline-block mt-2 text-xs font-medium rounded-full px-3 py-1 ${
                        r.priority === 'critical'
                          ? 'bg-red-100 text-red-800'
                          : r.priority === 'high'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {r.priority}
                    </span>
                  </div>

                  <DonateButton requestId={r.id} />
                </div>
              ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-heading font-semibold mb-4">
            Profile Summary
          </h3>

          {profile ? (
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-500">Name:</span> {profile.full_name}</p>
              <p><span className="text-gray-500">Phone:</span> {profile.phone}</p>
              <p><span className="text-gray-500">City:</span> {profile.city}, {profile.state}</p>
              <p><span className="text-gray-500">Age:</span> {profile.age}</p>

              <button
                className="btn-outline text-sm mt-4"
                onClick={toggleAvailability}
              >
                {profile.is_available ? 'Set Unavailable' : 'Set Available'}
              </button>
            </div>
          ) : (
            <p className="text-gray-500">Loading profile...</p>
          )}
        </div>

        <div className="card">
          <h3 className="font-heading font-semibold mb-4">
            Recent Donations
          </h3>

          {loading ? (
            <p className="text-gray-500 text-sm">Loading...</p>
          ) : donations.length === 0 ? (
            <p className="text-gray-500 text-sm">No donations yet</p>
          ) : (
            <div className="space-y-3">
              {donations.slice(0, 5).map((d) => (
                <div
                  key={d.id}
                  className="flex justify-between text-sm border-b border-gray-50 pb-2"
                >
                  <div>
                    <p className="font-medium">{d.donation_date}</p>
                    <p className="text-gray-500">
                      {d.hospital?.hospital_name || 'No hospital'} · {d.units_donated} unit(s)
                    </p>
                  </div>

                  <span className={`badge badge-${d.status === 'completed' ? 'fulfilled' : 'pending'}`}>
                    {d.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
