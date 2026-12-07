import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import DonorRegister from './pages/public/DonorRegister';
import HospitalRegister from './pages/public/HospitalRegister';
import About from './pages/public/About';
import Contact from './pages/public/Contact';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminDonors from './pages/admin/Donors';
import AdminHospitals from './pages/admin/Hospitals';
import AdminRequests from './pages/admin/Requests';
import AdminInventory from './pages/admin/Inventory';
import AdminDonations from './pages/admin/Donations';
import AdminUsers from './pages/admin/Users';
import AdminProfile from './pages/admin/Profile';

// Donor pages
import DonorDashboard from './pages/donor/Dashboard';
import DonorProfile from './pages/donor/Profile';
import DonorHistory from './pages/donor/History';
import DonorRequests from './pages/donor/Requests';

// Hospital pages
import HospitalDashboard from './pages/hospital/Dashboard';
import HospitalProfile from './pages/hospital/Profile';
import HospitalCreateRequest from './pages/hospital/CreateRequest';
import HospitalRequests from './pages/hospital/Requests';
import HospitalInventory from './pages/hospital/Inventory';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register/donor" element={<DonorRegister />} />
      <Route path="/register/hospital" element={<HospitalRegister />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/donors" element={<ProtectedRoute roles={['admin']}><AdminDonors /></ProtectedRoute>} />
      <Route path="/admin/hospitals" element={<ProtectedRoute roles={['admin']}><AdminHospitals /></ProtectedRoute>} />
      <Route path="/admin/requests" element={<ProtectedRoute roles={['admin']}><AdminRequests /></ProtectedRoute>} />
      <Route path="/admin/inventory" element={<ProtectedRoute roles={['admin']}><AdminInventory /></ProtectedRoute>} />
      <Route path="/admin/donations" element={<ProtectedRoute roles={['admin']}><AdminDonations /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/profile" element={<ProtectedRoute roles={['admin']}><AdminProfile /></ProtectedRoute>} />

      {/* Donor */}
      <Route path="/donor" element={<ProtectedRoute roles={['donor']}><DonorDashboard /></ProtectedRoute>} />
      <Route path="/donor/profile" element={<ProtectedRoute roles={['donor']}><DonorProfile /></ProtectedRoute>} />
      <Route path="/donor/history" element={<ProtectedRoute roles={['donor']}><DonorHistory /></ProtectedRoute>} />
      <Route path="/donor/requests" element={<ProtectedRoute roles={['donor']}><DonorRequests /></ProtectedRoute>} />

      {/* Hospital */}
      <Route path="/hospital" element={<ProtectedRoute roles={['hospital']}><HospitalDashboard /></ProtectedRoute>} />
      <Route path="/hospital/profile" element={<ProtectedRoute roles={['hospital']}><HospitalProfile /></ProtectedRoute>} />
      <Route path="/hospital/create-request" element={<ProtectedRoute roles={['hospital']}><HospitalCreateRequest /></ProtectedRoute>} />
      <Route path="/hospital/requests" element={<ProtectedRoute roles={['hospital']}><HospitalRequests /></ProtectedRoute>} />
      <Route path="/hospital/inventory" element={<ProtectedRoute roles={['hospital']}><HospitalInventory /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
