import { useEffect, useState } from 'react';
import api from '../api'; // <-- ADJUST: your axios instance / helper

const STATUSES = ['pending', 'contacted', 'confirmed', 'donated', 'declined'];

// Usage on the hospital side, under each request:
//   <RequestResponses requestId={request._id} />
export default function RequestResponses({ requestId }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await api.get(`/requests/${requestId}/responses`);
      setItems(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load responses');
    }
  };

  useEffect(() => { load(); }, [requestId]);

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/responses/${id}`, { status });
      setItems(prev => prev.map(i => (i._id === id ? { ...i, status } : i)));
    } catch (e) {
      alert(e.response?.data?.message || 'Could not update status');
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <h4>Donors who responded ({items.length})</h4>
      {error && <div style={{ color: '#b91c1c' }}>{error}</div>}
      {items.length === 0 && !error && <div>No responses yet.</div>}
      {items.map(r => (
        <div key={r._id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #eee' }}>
          <div style={{ flex: 1 }}>
            <strong>{r.donor?.name}</strong> · {r.donor?.bloodGroup}
            <div style={{ fontSize: 13, color: '#555' }}>
              {new Date(r.createdAt).toLocaleString()}
            </div>
          </div>
          {r.donor?.phone && <a href={`tel:${r.donor.phone}`}>Call {r.donor.phone}</a>}
          <select value={r.status} onChange={e => changeStatus(r._id, e.target.value)}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}
