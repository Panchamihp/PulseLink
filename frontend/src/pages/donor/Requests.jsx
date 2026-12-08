import { useEffect, useState } from 'react';
import {
  LayoutDashboard, User, History, Droplets,
  MapPin, CalendarDays
} from 'lucide-react';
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

const PRIORITY_STYLE = {
  critical: 'bg-red-100 text-red-800',
  high: 'bg-orange-100 text-orange-800',
  medium: 'bg-blue-100 text-blue-800',
  low: 'bg-gray-100 text-gray-700'
};

const STATUS_STYLE = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-indigo-100 text-indigo-800'
};

export default function DonorRequests() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('mine');

  useEffect(() => {
    api.get('/donors/me/requests')
      .then((res) => setRequests(res.data.data))
      .catch(() => toast.error('Failed to load blood requests'))
      .finally(() => setLoading(false));
  }, []);

  const mine = requests.filter((r) => r.matches_my_group);
  const visible = tab === 'mine' ? mine : requests;

  return (
    <DashboardLayout sidebarItems={sidebar} title="Blood Requests">
      <div className="card mb-6">
        <h3 className="font-heading font-semibold mb-1">
          Your Blood Group: {profile?.blood_group || '-'}
        </h3>
        <p className="text-sm text-gray-600">
          These are open requests from hospitals.
          {profile && !profile.is_available && (
            <span className="block text-red-600 mt-1">
              You are set as Unavailable. Turn availability on from your Dashboard.
            </span>
          )}
        </p>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setTab('mine')}
          className={tab === 'mine' ? 'btn-primary text-sm' : 'btn-outline text-sm'}
        >
          My blood group ({mine.length})
        </button>

        <button
          type="button"
          onClick={() => setTab('all')}
          className={tab === 'all' ? 'btn-primary text-sm' : 'btn-outline text-sm'}
        >
          All requests ({requests.length})
        </button>
      </div>

      {loading ? (
        <div className="card text-center text-gray-500">
          Loading requests...
        </div>
      ) : visible.length === 0 ? (
        <div className="card text-center text-gray-500">
          {tab === 'mine'
            ? `No open requests for ${profile?.blood_group || 'your blood group'} right now.`
            : 'No open blood requests right now.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((r) => (
            <div
              key={r.id}
              className={`card ${r.matches_my_group ? 'ring-2 ring-teal-500' : ''}`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-2xl font-bold text-teal-700">
                    {r.blood_group}
                  </p>
                  <p className="text-sm text-gray-600">
                    {r.units_required} unit(s) needed
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className={`text-xs font-medium rounded-full px-3 py-1 ${PRIORITY_STYLE[r.priority] || PRIORITY_STYLE.medium}`}>
                    {r.priority}
                  </span>
                  <span className={`text-xs font-medium rounded-full px-3 py-1 ${STATUS_STYLE[r.status] || 'bg-gray-100 text-gray-700'}`}>
                    {r.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <p className="font-medium">
                {r.hospital?.hospital_name || 'Hospital'}
                {r.hospital?.contact_number && ` [${r.hospital.contact_number}]`}
              </p>

              <div className="text-sm text-gray-600 mt-2 space-y-1">
                <p className="flex items-center gap-2">
                  <MapPin size={14} />
                  {r.hospital?.city}
                  {r.hospital?.state ? `, ${r.hospital.state}` : ''}
                </p>

                <p className="flex items-center gap-2">
                  <CalendarDays size={14} />
                  Needed by {r.required_date}
                </p>

                {r.reason && (
                  <p className="text-gray-500">Reason: {r.reason}</p>
                )}
              </div>

              {r.matches_my_group && (
                <>
                  <p className="text-xs text-teal-700 font-medium mt-3">
                    ✓ Matches your blood group
                  </p>

                  <div className="mt-4">
                    <DonateButton requestId={r.id} />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}