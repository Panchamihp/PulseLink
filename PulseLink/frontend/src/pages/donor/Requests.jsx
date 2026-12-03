import { useEffect, useState } from 'react';
import { LayoutDashboard, User, History, Droplets } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const sidebar = [
  { path: '/donor', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/donor/profile', label: 'My Profile', icon: User },
  { path: '/donor/history', label: 'Donation History', icon: History },
  { path: '/donor/requests', label: 'Blood Requests', icon: Droplets }
];

export default function DonorRequests() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Donors can view requests via hospital endpoint isn't allowed, so we use a public-ish approach
    // In this setup, donors don't have GET /requests permission. Show message.
    setLoading(false);
  }, []);

  return (
    <DashboardLayout sidebarItems={sidebar} title="Blood Availability & Requests">
      <div className="card mb-6">
        <h3 className="font-heading font-semibold mb-2">Your Blood Group: {profile?.blood_group || '-'}</h3>
        <p className="text-sm text-gray-600">
          Stay available so hospitals and admins can reach out when your blood group is needed.
          Toggle your availability from the Dashboard or Profile page.
        </p>
      </div>

      <div className="card">
        <h3 className="font-heading font-semibold mb-4">How Matching Works</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>• Hospitals create blood requests for specific blood groups.</li>
          <li>• Admins manage and approve requests.</li>
          <li>• When a donation is scheduled for you, it appears in your Donation History.</li>
          <li>• Keep your availability status up to date for better matching.</li>
        </ul>
      </div>
    </DashboardLayout>
  );
}
