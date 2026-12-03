import { useEffect, useState } from 'react';
import { LayoutDashboard, User, PlusCircle, ClipboardList, Package } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import FormField from '../../components/FormField';
import ChangePasswordForm from '../../components/ChangePasswordForm';
import { validateName, validateContactNumber, validateRequired, onlyErrors } from '../../utils/validators';
import toast from 'react-hot-toast';

const validateProfile = (f) => onlyErrors({
  hospital_name:
    validateRequired(f.hospital_name || '', 'Hospital name') ||
    ((f.hospital_name || '').trim().length < 3 ? 'Hospital name must be at least 3 characters.' : ''),
  contact_number: validateContactNumber(f.contact_number || ''),
  contact_person: (f.contact_person || '').trim() ? validateName(f.contact_person, 'Contact person') : '',
  city: validateName(f.city || '', 'City'),
  state: validateName(f.state || '', 'State')
});

const sidebar = [
  { path: '/hospital', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/hospital/profile', label: 'My Profile', icon: User },
  { path: '/hospital/create-request', label: 'Create Request', icon: PlusCircle },
  { path: '/hospital/requests', label: 'My Requests', icon: ClipboardList },
  { path: '/hospital/inventory', label: 'Blood Inventory', icon: Package }
];

export default function HospitalProfile() {
  const { profile, fetchMe, user } = useAuth();
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        hospital_name: profile.hospital_name || '',
        contact_number: profile.contact_number || '',
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || '',
        contact_person: profile.contact_person || '',
        license_number: profile.license_number || ''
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
      await api.put('/hospitals/me', { ...form, contact_number: form.contact_number.replace(/[\s-]/g, '') });
      toast.success('Profile updated');
      fetchMe();
    } catch (err) {
      const be = err.response?.data?.errors;
      if (be) setErrors(be);
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="Hospital Profile">
      <div className="max-w-2xl space-y-6">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-heading font-semibold">Hospital Information</h3>
            <span className={`badge badge-${profile?.verification_status === 'verified' ? 'verified' : 'pending'}`}>
              {profile?.verification_status}
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-4">Email: {user?.email}</p>
          <form onSubmit={handleUpdate} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Hospital Name" error={errors.hospital_name} className="md:col-span-2">
              <input name="hospital_name" className={cls('hospital_name')} value={form.hospital_name || ''} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="Contact Number" error={errors.contact_number}>
              <input name="contact_number" className={cls('contact_number')} value={form.contact_number || ''} onChange={handleChange} onBlur={handleBlur} inputMode="numeric" />
            </FormField>
            <FormField label="Contact Person" error={errors.contact_person}>
              <input name="contact_person" className={cls('contact_person')} value={form.contact_person || ''} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="License Number">
              <input name="license_number" className="input-field" value={form.license_number || ''} onChange={handleChange} />
            </FormField>
            <FormField label="City" error={errors.city}>
              <input name="city" className={cls('city')} value={form.city || ''} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="State" error={errors.state}>
              <input name="state" className={cls('state')} value={form.state || ''} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="Address" className="md:col-span-2">
              <input name="address" className="input-field" value={form.address || ''} onChange={handleChange} />
            </FormField>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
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
