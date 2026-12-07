import { useState } from 'react';
import api from '../api'; // <-- ADJUST: your axios instance / helper

// Usage inside each request row on the donor dashboard:
//   <DonateButton requestId={r._id} />
export default function DonateButton({ requestId }) {
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDonate = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post(`/requests/${requestId}/respond`);
      setHospital(res.data.hospital);
    } catch (e) {
      setError(e.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (hospital) {
    return (
      <div style={{ marginTop: 8, fontSize: 14 }}>
        <div style={{ color: '#047857', fontWeight: 600 }}>Response sent. Please contact the hospital:</div>
        <div><strong>{hospital.name}</strong></div>
        {hospital.address && <div>{hospital.address}</div>}
        {hospital.phone && (
          <a href={`tel:${hospital.phone}`} style={{ color: '#0f766e', fontWeight: 600 }}>
            Call {hospital.phone}
          </a>
        )}
      </div>
    );
  }

  return (
    <div style={{ marginTop: 8 }}>
      <button
        onClick={handleDonate}
        disabled={loading}
        style={{
          padding: '6px 14px', borderRadius: 8, border: '1px solid #0f766e',
          background: '#0f766e', color: '#fff', cursor: 'pointer',
        }}
      >
        {loading ? 'Sending...' : 'I can donate'}
      </button>
      {error && <div style={{ color: '#b91c1c', fontSize: 13, marginTop: 4 }}>{error}</div>}
    </div>
  );
}
