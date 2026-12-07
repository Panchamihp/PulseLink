import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pulselink_token');
    const savedUser = localStorage.getItem('pulselink_user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      fetchMe();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchMe = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
      setProfile(res.data.data.profile);
      localStorage.setItem('pulselink_user', JSON.stringify(res.data.data.user));
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: u, profile: p } = res.data.data;
    localStorage.setItem('pulselink_token', token);
    localStorage.setItem('pulselink_user', JSON.stringify(u));
    setUser(u);
    setProfile(p);
    return res.data;
  };

  const registerDonor = async (data) => {
    const res = await api.post('/auth/register/donor', data);
    const { token, user: u, donor } = res.data.data;
    localStorage.setItem('pulselink_token', token);
    localStorage.setItem('pulselink_user', JSON.stringify(u));
    setUser(u);
    setProfile(donor);
    return res.data;
  };

  const registerHospital = async (data) => {
    const res = await api.post('/auth/register/hospital', data);
    const { token, user: u, hospital } = res.data.data;
    localStorage.setItem('pulselink_token', token);
    localStorage.setItem('pulselink_user', JSON.stringify(u));
    setUser(u);
    setProfile(hospital);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('pulselink_token');
    localStorage.removeItem('pulselink_user');
    setUser(null);
    setProfile(null);
  };

  const value = {
    user,
    profile,
    loading,
    login,
    registerDonor,
    registerHospital,
    logout,
    fetchMe,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isDonor: user?.role === 'donor',
    isHospital: user?.role === 'hospital'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
