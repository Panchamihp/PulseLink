import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo';
import FormField from '../../components/FormField';
import { useAuth } from '../../context/AuthContext';
import { validateEmail } from '../../utils/validators';
import { getErrorMessage } from '../../utils/errors';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    const emailErr = validateEmail(email);
    if (emailErr) errs.email = emailErr;
    if (!password) errs.password = 'Password is required.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error(Object.values(errs)[0]);
      return;
    }
    setLoading(true);
    try {
      const res = await login(email.trim().toLowerCase(), password);
      toast.success(res.message || 'Login successful!');
      const role = res.data.user.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'donor') navigate('/donor');
      else if (role === 'hospital') navigate('/hospital');
      else navigate('/');
    } catch (err) {
      const msg = getErrorMessage(err, 'Login failed.');
      setErrors(/password/i.test(msg) ? { password: msg } : { email: msg });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mint-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="mb-8">
        <Logo size="lg" />
      </div>
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-heading font-bold text-center text-gray-900 mb-1">Welcome Back</h1>
        <p className="text-center text-gray-500 text-sm mb-6">Sign in to your PulseLink account</p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField label="Email" error={errors.email}>
            <input
              type="email"
              className={`input-field ${errors.email ? 'border-red-500 focus:ring-red-400' : ''}`}
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: undefined }); }}
              placeholder="you@example.com"
            />
          </FormField>
          <FormField label="Password" error={errors.password}>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                className={`input-field pr-10 ${errors.password ? 'border-red-500 focus:ring-red-400' : ''}`}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: undefined }); }}
                placeholder="••••••••"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </FormField>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          Don't have an account?{' '}
          <Link to="/register/donor" className="text-teal-700 font-medium hover:underline">
            Register as Donor
          </Link>
          {' · '}
          <Link to="/register/hospital" className="text-teal-700 font-medium hover:underline">
            Hospital
          </Link>
        </div>

        <div className="mt-6 p-3 bg-mint-50 rounded-lg text-xs text-gray-600">
          <p className="font-medium mb-1">Demo Accounts:</p>
          <p>Admin: admin@pulselink.com / Admin@123</p>
          <p>Donor: rahul.donor@example.com / Donor@123</p>
          <p>Hospital: apollo.hospital@example.com / Hospital@123</p>
        </div>
      </div>
    </div>
  );
}
