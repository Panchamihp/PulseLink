import { useEffect, useState } from 'react';
import { LayoutDashboard, User, History, Droplets } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import FormField from '../../components/FormField';
import ChangePasswordForm from '../../components/ChangePasswordForm';
import { validateName, validatePhone, onlyErrors } from '../../utils/validators';
import toast from 'react-hot-toast';

const validateProfile = (f) => onlyErrors({
  full_name: validateName(f.full_name, 'Full name'),
  phone: validatePhone(f.phone),
  city: validateName(f.city, 'City'),
  state: validateName(f.state, 'State')
});

const sidebar = [
  { path: '/donor', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/donor/profile', label: 'My Profile', icon: User },
  { path: '/donor/history', label: 'Donation History', icon: History },
  { path: '/donor/requests', label: 'Blood Requests', icon: Droplets }
];

export default function DonorProfile() {
  const { profile, fetchMe, user } = useAuth();
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || '',
        gender: profile.gender || ''
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...form, [name]: value };
    setForm(next);
    if (errors[name]) {
      const msg = validateProfile(next)[name];
      setErrors((prev) => { const n = { ...prev }; if (msg) n[name] = msg; else delete n[name]; return n; });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const msg = validateProfile({ ...form, [name]: value })[name];
    setErrors((prev) => { const n = { ...prev }; if (msg) n[name] = msg; else delete n[name]; return n; });
  };

  const cls = (name) => `input-field ${errors[name] ? 'border-red-500 focus:ring-red-400' : ''}`;

  const handleUpdate = async (e) => {
    e.preventDefault();
    const errs = validateProfile(form);
    setErrors(errs);
    const keys = Object.keys(errs);
    if (keys.length) {
      toast.error(`Please fix ${keys.length} error${keys.length > 1 ? 's' : ''}: ${errs[keys[0]]}`);
      document.querySelector(`[name="${keys[0]}"]`)?.focus();
      return;
    }
    setLoading(true);
    try {
      await api.put('/donors/me', { ...form, phone: form.phone.replace(/[\s-]/g, '') });
      toast.success('Profile updated');
      fetchMe();
    } catch (err) {
      const be = err.response?.data?.errors;
      if (be) setErrors(be);
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="My Profile">
      <div className="max-w-2xl space-y-6">
        <div className="card">
          <h3 className="font-heading font-semibold mb-4">Personal Information</h3>
          <div className="grid grid-cols-2 gap-3 text-sm mb-6">
            <p><span className="text-gray-500">Email:</span> {user?.email}</p>
            <p><span className="text-gray-500">Blood Group:</span> {profile?.blood_group}</p>
            <p><span className="text-gray-500">Age:</span> {profile?.age}</p>
            <p><span className="text-gray-500">Verified:</span> {profile?.is_verified ? 'Yes' : 'Pending'}</p>
          </div>
          <form onSubmit={handleUpdate} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Full Name" error={errors.full_name}>
              <input name="full_name" className={cls('full_name')} value={form.full_name || ''} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="Phone" error={errors.phone}>
              <input name="phone" className={cls('phone')} value={form.phone || ''} onChange={handleChange} onBlur={handleBlur} inputMode="numeric" />
            </FormField>
            <FormField label="Gender">
              <select name="gender" className="input-field" value={form.gender || ''} onChange={handleChange}>
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </FormField>
            <FormField label="City" error={errors.city}>
              <input name="city" className={cls('city')} value={form.city || ''} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="State" error={errors.state}>
              <input name="state" className={cls('state')} value={form.state || ''} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="Address">
              <input name="address" className="input-field" value={form.address || ''} onChange={handleChange} />
            </FormField>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h3 className="font-heading font-semibold mb-4">Change Password</h3>
          <ChangePasswordForm />
        </div>
      </div>
    </DashboardLayout>
  );
}
