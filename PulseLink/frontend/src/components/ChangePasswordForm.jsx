import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import FormField from './FormField';
import PasswordStrength from './PasswordStrength';
import { validatePassword } from '../utils/validators';

const validate = (f) => {
  const e = {};
  if (!f.currentPassword) e.currentPassword = 'Current password is required.';
  const pwErr = validatePassword(f.newPassword);
  if (pwErr) e.newPassword = pwErr;
  else if (f.newPassword === f.currentPassword) e.newPassword = 'New password must be different from the current password.';
  if (!f.confirmPassword) e.confirmPassword = 'Please confirm the new password.';
  else if (f.confirmPassword !== f.newPassword) e.confirmPassword = 'Passwords do not match.';
  return e;
};

export default function ChangePasswordForm() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const cls = (name) => `input-field ${errors[name] ? 'border-red-500 focus:ring-red-400' : ''}`;
  const type = show ? 'text' : 'password';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    const keys = Object.keys(errs);
    if (keys.length) {
      toast.error(errs[keys[0]]);
      document.querySelector(`[name="${keys[0]}"]`)?.focus();
      return;
    }
    setLoading(true);
    try {
      await api.put('/auth/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      toast.success('Password updated successfully');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setErrors({});
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update password.';
      if (/current/i.test(msg)) setErrors({ currentPassword: msg });
      else setErrors({ newPassword: msg });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 max-w-sm">
      <FormField label="Current Password" error={errors.currentPassword}>
        <input type={type} name="currentPassword" className={cls('currentPassword')} value={form.currentPassword} onChange={handleChange} />
      </FormField>

      <FormField label="New Password" error={errors.newPassword}>
        <input type={type} name="newPassword" className={cls('newPassword')} value={form.newPassword} onChange={handleChange} />
        <PasswordStrength password={form.newPassword} />
      </FormField>

      <FormField label="Confirm New Password" error={errors.confirmPassword}>
        <input type={type} name="confirmPassword" className={cls('confirmPassword')} value={form.confirmPassword} onChange={handleChange} />
      </FormField>

      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show passwords
      </label>

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}
