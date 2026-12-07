
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  PlusCircle,
  ClipboardList,
  Package
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import toast from 'react-hot-toast';

const sidebar = [
  { path: '/hospital', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/hospital/profile', label: 'My Profile', icon: User },
  { path: '/hospital/create-request', label: 'Create Request', icon: PlusCircle },
  { path: '/hospital/requests', label: 'My Requests', icon: ClipboardList },
  { path: '/hospital/inventory', label: 'Blood Inventory', icon: Package }
];

const STATUSES = [
  'pending',
  'approved',
  'in_progress',
  'fulfilled',
  'cancelled'
];

const RESPONSE_STATUSES = [
  'contacted',
  'confirmed',
  'donated',
  'declined'
];

export default function HospitalRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const [expandedRequest, setExpandedRequest] = useState(null);
  const [responses, setResponses] = useState({});
  const [responseLoading, setResponseLoading] = useState(null);

  const statusFilter = searchParams.get('status') || '';

  const visible = statusFilter
    ? requests.filter((r) => r.status === statusFilter)
    : requests;

  const fetchRequests = () => {
    setLoading(true);

    api.get('/hospitals/me/requests')
      .then((res) => setRequests(res.data.data))
      .catch(() => toast.error('Failed to load requests'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const cancelRequest = async (id) => {
    if (!confirm('Cancel this request?')) return;

    try {
      await api.patch(`/requests/${id}/cancel`);
      toast.success('Request cancelled');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const toggleResponses = async (requestId) => {
    if (expandedRequest === requestId) {
      setExpandedRequest(null);
      return;
    }

    setExpandedRequest(requestId);

    if (responses[requestId]) return;

    setResponseLoading(requestId);

    try {
      const res = await api.get(
        `/responses/requests/${requestId}/responses`
      );

      setResponses((previous) => ({
        ...previous,
        [requestId]: res.data.data || []
      }));
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to load donor responses'
      );
      setExpandedRequest(null);
    } finally {
      setResponseLoading(null);
    }
  };

  const updateResponseStatus = async (responseId, requestId, status) => {
    try {
      await api.patch(`/responses/responses/${responseId}`, { status });

      setResponses((previous) => ({
        ...previous,
        [requestId]: previous[requestId].map((response) =>
          response.id === responseId
            ? { ...response, status }
            : response
        )
      }));

      toast.success('Donor response status updated');
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to update response status'
      );
    }
  };

  return (
    <DashboardLayout sidebarItems={sidebar} title="My Blood Requests">

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          className="input-field w-48"
          value={statusFilter}
          onChange={(e) =>
            e.target.value
              ? setSearchParams({ status: e.target.value })
              : setSearchParams({})
          }
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>

        <p className="text-sm text-gray-500">
          Showing {visible.length} of {requests.length} requests
        </p>
      </div>

      <div className="table-container">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Blood</th>
              <th className="px-4 py-3 font-medium">Units</th>
              <th className="px-4 py-3 font-medium">Priority</th>
              <th className="px-4 py-3 font-medium">Required</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  {statusFilter
                    ? `No ${statusFilter.replace('_', ' ')} requests.`
                    : 'No requests yet. Create one!'}
                </td>
              </tr>
            ) : (
              visible.map((r) => (
                <>
                  <tr key={r.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">{r.id}</td>

                    <td className="px-4 py-3">
                      <span className="badge badge-verified">
                        {r.blood_group}
                      </span>
                    </td>

                    <td className="px-4 py-3">{r.units_required}</td>

                    <td className="px-4 py-3">
                      <span className={`badge badge-${r.priority}`}>
                        {r.priority}
                      </span>
                    </td>

                    <td className="px-4 py-3">{r.required_date}</td>

                    <td className="px-4 py-3">
                      <span className={`badge badge-${r.status}`}>
                        {r.status}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <button
                          className="text-xs text-teal-700 hover:underline"
                          onClick={() => toggleResponses(r.id)}
                        >
                          {responseLoading === r.id
                            ? 'Loading donors...'
                            : expandedRequest === r.id
                            ? 'Hide Donors'
                            : 'View Donors'}
                        </button>

                        {['pending', 'approved'].includes(r.status) && (
                          <button
                            className="text-xs text-red-600 hover:underline"
                            onClick={() => cancelRequest(r.id)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {expandedRequest === r.id && (
                    <tr key={`responses-${r.id}`}>
                      <td colSpan={7} className="px-4 py-4 bg-teal-50">
                        <h4 className="font-semibold mb-3">
                          Donors who responded
                        </h4>

                        {!responses[r.id] ||
                        responses[r.id].length === 0 ? (
                          <p className="text-sm text-gray-500">
                            No donors have responded to this request yet.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {responses[r.id].map((response) => (
                              <div
                                key={response.id}
                                className="bg-white rounded-lg p-3 border border-gray-100"
                              >
                                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
                                  <div className="text-sm space-y-1">
                                    <p className="font-semibold">
                                      {response.donor?.full_name || 'Donor'}
                                    </p>

                                    <p className="text-gray-600">
                                      Blood group: {response.donor?.blood_group || '-'}
                                    </p>

                                    <p className="text-gray-600">
                                      Phone: {response.donor?.phone || '-'}
                                    </p>

                                    <p className="text-gray-600">
                                      City: {response.donor?.city || '-'}
                                    </p>

                                    <p className="text-gray-600">
                                      Current status: {response.status}
                                    </p>
                                  </div>

                                  <div>
                                    <label className="block text-xs text-gray-500 mb-1">
                                      Update response status
                                    </label>

                                    <select
                                      className="input-field"
                                      value={response.status}
                                      onChange={(e) =>
                                        updateResponseStatus(
                                          response.id,
                                          r.id,
                                          e.target.value
                                        )
                                      }
                                    >
                                      <option value="pending">Pending</option>
                                      {RESPONSE_STATUSES.map((status) => (
                                        <option key={status} value={status}>
                                          {status.charAt(0).toUpperCase() +
                                            status.slice(1)}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
