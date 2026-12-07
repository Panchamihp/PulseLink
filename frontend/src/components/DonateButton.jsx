
import { useState } from 'react';
import api from '../services/api';

export default function DonateButton({ requestId }) {
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDonate = async () => {
    if (!requestId) {
      setError('Invalid blood request.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post(
        `/responses/requests/${requestId}/respond`
      );

      setHospital(res.data.data.hospital);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to send your response. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (hospital) {
    return (
      <div
        style={{
          marginTop: 12,
          padding: 12,
          borderRadius: 8,
          background: '#ecfdf5',
          border: '1px solid #a7f3d0'
        }}
      >
        <p style={{ color: '#047857', fontWeight: 600 }}>
          Response sent successfully!
        </p>

        <p>
          <strong>{hospital.hospital_name}</strong>
        </p>

        {hospital.address && (
          <p>{hospital.address}</p>
        )}

        {hospital.city && (
          <p>{hospital.city}, {hospital.state}</p>
        )}

        {hospital.contact_number && (
          <a
            href={`tel:${hospital.contact_number}`}
            style={{
              color: '#0f766e',
              fontWeight: 600
            }}
          >
            Call Hospital: {hospital.contact_number}
          </a>
        )}
      </div>
    );
  }

  return (
    <div style={{ marginTop: 10 }}>
      <button
        type="button"
        onClick={handleDonate}
        disabled={loading}
        style={{
          padding: '8px 16px',
          borderRadius: 8,
          border: 'none',
          background: loading ? '#94a3b8' : '#0f766e',
          color: '#ffffff',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontWeight: 600
        }}
      >
        {loading ? 'Sending...' : 'I can donate'}
      </button>

      {error && (
        <p
          style={{
            color: '#b91c1c',
            fontSize: 13,
            marginTop: 6
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
