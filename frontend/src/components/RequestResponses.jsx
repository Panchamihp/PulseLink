
import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const STATUSES = [
  'pending',
  'contacted',
  'confirmed',
  'donated',
  'declined'
];

export default function RequestResponses({ requestId }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState('');

  useEffect(() => {
    const loadResponses = async () => {
      if (!requestId) {
        setError('Request ID is missing');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const res = await api.get(
          `/responses/requests/${requestId}/responses`
        );

        setItems(res.data.data || []);
      } catch (e) {
        setError(
          e.response?.data?.message || 'Could not load responses'
        );
      } finally {
        setLoading(false);
      }
    };

    loadResponses();
  }, [requestId]);

  const changeStatus = async (id, status) => {
    try {
      setUpdating(id);

      await api.patch(`/responses/responses/${id}`, { status });

      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );

      toast.success('Response status updated');
    } catch (e) {
      toast.error(
        e.response?.data?.message || 'Could not update status'
      );
    } finally {
      setUpdating('');
    }
  };

  return (
    <div className="mt-4">
      <h4 className="font-semibold mb-3">
        Donors who responded ({items.length})
      </h4>

      {loading && <p className="text-sm text-gray-500">Loading responses...</p>}

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {!loading && !error && items.length === 0 && (
        <p className="text-sm text-gray-500">No responses yet.</p>
      )}

      {!loading && !error && items.map((r) => (
        <div
          key={r.id}
          className="flex flex-col md:flex-row md:items-center gap-3 py-3 border-b border-gray-200"
        >
          <div className="flex-1 text-sm">
            <p className="font-semibold">
              {r.donor?.full_name || 'Unknown donor'}
            </p>

            <p className="text-gray-600">
              Blood group: {r.donor?.blood_group || 'N/A'}
            </p>

            <p className="text-gray-600">
              Phone: {r.donor?.phone || 'N/A'}
            </p>

            <p className="text-gray-500 text-xs">
              {r.createdAt
                ? new Date(r.createdAt).toLocaleString()
                : ''}
            </p>
          </div>

          {r.donor?.phone && (
            <a
              href={`tel:${r.donor.phone}`}
              className="text-sm text-teal-700 font-medium hover:underline"
            >
              Call Donor
            </a>
          )}

          <select
            className="input-field"
            value={r.status || 'pending'}
            disabled={updating === r.id}
            onChange={(e) => changeStatus(r.id, e.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          {updating === r.id && (
            <small className="text-gray-500">Updating...</small>
          )}
        </div>
      ))}
    </div>
  );
}
