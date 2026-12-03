import { LayoutDashboard, Users, Building2, Droplets, Package, ClipboardList, UserCog, User } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import ChangePasswordForm from '../../components/ChangePasswordForm';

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

export default function AdminProfile() {
  const { user } = useAuth();
  return (
    <DashboardLayout sidebarItems={sidebar} title="My Profile">
      <div className="max-w-lg space-y-6">
        <div className="card">
          <h3 className="font-heading font-semibold mb-4">Account Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Email</span>
              <span className="font-medium">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Role</span>
              <span className="font-medium capitalize">{user?.role}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className="badge badge-verified">Active</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-heading font-semibold mb-4">Change Password</h3>
          <ChangePasswordForm />
        </div>
      </div>
    </DashboardLayout>
  );
}
