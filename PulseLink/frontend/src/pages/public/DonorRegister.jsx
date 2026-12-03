import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo';
import FormField from '../../components/FormField';
import { useAuth } from '../../context/AuthContext';
import { validateDonorForm } from '../../utils/validators';
import { getErrorMessage } from '../../utils/errors';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function DonorRegister() {
  const [form, setForm] = useState({
    full_name: '', email: '', password: '', phone: '', blood_group: '',
    age: '', gender: '', address: '', city: '', state: ''
  });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { registerDonor } = useAuth();
  const navigate = useNavigate();

  const setFieldError = (name, value) => {
    const msg = validateDonorForm({ ...form, [name]: value })[name];
    setErrors((prev) => {
      const next = { ...prev };
      if (msg) next[name] = msg; else delete next[name];
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // re-check live only for fields that already show an error
    if (errors[name]) setFieldError(name, value);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (name in validateDonorForm({ ...form, [name]: value }) || errors[name]) {
      setFieldError(name, value);
    }
  };

  const cls = (name) => `input-field ${errors[name] ? 'border-red-500 focus:ring-red-400' : ''}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateDonorForm(form);
    setErrors(errs);
    const keys = Object.keys(errs);
    if (keys.length) {
      toast.error(`Please fix ${keys.length} error${keys.length > 1 ? 's' : ''}: ${errs[keys[0]]}`);
      document.querySelector(`[name="${keys[0]}"]`)?.focus();
      return;
    }
    setLoading(true);
    try {
      const res = await registerDonor({
        ...form,
        email: form.email.trim().toLowerCase(),
        phone: form.phone.replace(/[\s-]/g, ''),
        age: parseInt(form.age, 10)
      });
      toast.success(res.message || 'Registration successful!');
      navigate('/donor');
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) setErrors(backendErrors);
      toast.error(getErrorMessage(err, 'Registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mint-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-center mb-6">
          <Logo size="lg" />
        </div>
        <div className="card">
          <h1 className="text-2xl font-heading font-bold text-center mb-1">Donor Registration</h1>
          <p className="text-center text-gray-500 text-sm mb-6">Join PulseLink and help save lives</p>

          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Full Name *" error={errors.full_name} className="md:col-span-2">
              <input name="full_name" className={cls('full_name')} value={form.full_name} onChange={handleChange} onBlur={handleBlur} />
            </FormField>

            <FormField label="Email *" error={errors.email}>
              <input type="email" name="email" className={cls('email')} value={form.email} onChange={handleChange} onBlur={handleBlur} placeholder="name@gmail.com" />
            </FormField>

            <FormField label="Password *" error={errors.password} hint="Min 8 characters with uppercase, lowercase, number and special character.">
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  className={`${cls('password')} pr-10`}
                  value={form.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </FormField>

            <FormField label="Phone *" error={errors.phone}>
              <input name="phone" className={cls('phone')} value={form.phone} onChange={handleChange} onBlur={handleBlur} placeholder="10-digit mobile number" inputMode="numeric" />
            </FormField>

            <FormField label="Blood Group *" error={errors.blood_group}>
              <select name="blood_group" className={cls('blood_group')} value={form.blood_group} onChange={handleChange} onBlur={handleBlur}>
                <option value="">Select</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </FormField>

            <FormField label="Age *" error={errors.age}>
              <input type="number" name="age" className={cls('age')} value={form.age} onChange={handleChange} onBlur={handleBlur} />
            </FormField>

            <FormField label="Gender">
              <select name="gender" className="input-field" value={form.gender} onChange={handleChange}>
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </FormField>

            <FormField label="Address" className="md:col-span-2">
              <input name="address" className="input-field" value={form.address} onChange={handleChange} />
            </FormField>

            <FormField label="City *" error={errors.city}>
              <input name="city" className={cls('city')} value={form.city} onChange={handleChange} onBlur={handleBlur} />
            </FormField>

            <FormField label="State *" error={errors.state}>
              <input name="state" className={cls('state')} value={form.state} onChange={handleChange} onBlur={handleBlur} />
            </FormField>

            <div className="md:col-span-2 mt-2">
              <button type="submit" className="btn-amber w-full" disabled={loading}>
                {loading ? 'Registering...' : 'Register as Donor'}
              </button>
            </div>
          </form>

          <p className="text-center text-sm text-gray-600 mt-5">
            Already have an account? <Link to="/login" className="text-teal-700 font-medium hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
