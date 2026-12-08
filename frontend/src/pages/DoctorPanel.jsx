import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Activity, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

const APPOINTMENT_STATUSES = [
  'Booked',
  'Checked-in',
  'In-consultation',
  'Completed',
  'Cancelled',
];

export default function DoctorPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [manualApptId, setManualApptId] = useState('');
  const [manualStatus, setManualStatus] = useState('Checked-in');
  const [updatingId, setUpdatingId] = useState(null);

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate('/', { replace: true });
  }, [logout, navigate]);

  const loadPanelData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [doctorsRes, apptsRes] = await Promise.allSettled([
        apiClient.get('/doctors'),
        apiClient.get('/appointments/my'),
      ]);

      if (
        (doctorsRes.status === 'rejected' && doctorsRes.reason?.response?.status === 401) ||
        (apptsRes.status === 'rejected' && apptsRes.reason?.response?.status === 401)
      ) {
        handleUnauthorized();
        return;
      }

      if (doctorsRes.status === 'fulfilled') {
        const docList = Array.isArray(doctorsRes.value.data)
          ? doctorsRes.value.data
          : doctorsRes.value.data?.doctors || doctorsRes.value.data?.data || [];
        setDoctors(docList);
      }

      if (apptsRes.status === 'fulfilled') {
        const apptList = Array.isArray(apptsRes.value.data)
          ? apptsRes.value.data
          : apptsRes.value.data?.appointments || apptsRes.value.data?.data || [];
        setAppointments(apptList);
      }
    } catch (err) {
      setError(err.message || 'Failed to load doctor panel data.');
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    loadPanelData();
  }, [loadPanelData]);

  const handleToggleAvailability = async (doctor) => {
    const id = doctor._id || doctor.id;
    const currentAvailable = doctor.isAvailable !== false && doctor.available !== false;
    const nextAvailable = !currentAvailable;

    setError('');
    setActionMsg('');
    setUpdatingId(id);

    try {
      await apiClient.patch(`/doctors/${id}`, {
        isAvailable: nextAvailable,
        available: nextAvailable,
      });

      setDoctors((prev) =>
        prev.map((d) =>
          (d._id || d.id) === id
            ? { ...d, isAvailable: nextAvailable, available: nextAvailable }
            : d
        )
      );
      setActionMsg(
        `Updated ${doctor.name} availability to ${nextAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.response?.data?.message || 'Failed to update doctor availability.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusUpdate = async (appointmentId, nextStatus) => {
    setError('');
    setActionMsg('');
    setUpdatingId(appointmentId);

    try {
      await apiClient.patch(`/appointments/${appointmentId}/status`, { status: nextStatus });

      setAppointments((prev) =>
        prev.map((appt) =>
          (appt._id || appt.id) === appointmentId ? { ...appt, status: nextStatus } : appt
        )
      );
      setActionMsg(`Appointment ${appointmentId} updated to "${nextStatus}".`);
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.response?.data?.message || 'Failed to update appointment status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleManualStatusSubmit = async (e) => {
    e.preventDefault();
    if (!manualApptId.trim()) return;
    await handleStatusUpdate(manualApptId.trim(), manualStatus);
    setManualApptId('');
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Welcome, {user?.name || 'Doctor'}. Manage availability and patient visit statuses.
          </p>
        </div>

        <button type="button" className="btn-secondary" onClick={loadPanelData} disabled={loading}>
          <RefreshCw size={16} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" aria-live="polite">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {actionMsg && (
        <div className="alert alert-success" role="status" aria-live="polite">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{actionMsg}</span>
        </div>
      )}

      <div className="doctor-panel-grid">
        <section className="clinical-card" aria-labelledby="availability-heading">
          <h2 id="availability-heading" className="section-heading">
            <UserCheck size={20} aria-hidden="true" />
            <span>Doctor Availability</span>
          </h2>

          {loading ? (
            <p className="empty-hint">Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p className="empty-hint">No doctors found.</p>
          ) : (
            <ul className="doctor-list">
              {doctors.map((doc) => {
                const id = doc._id || doc.id;
                const isAvailable = doc.isAvailable !== false && doc.available !== false;
                return (
                  <li key={id} className="doctor-row">
                    <div>
                      <p className="card-title">{doc.name}</p>
                      <p className="small-label">
                        {doc.specialization} · ₹{doc.consultationFee ?? doc.fee ?? 0}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={`btn-toggle ${isAvailable ? 'is-available' : 'is-unavailable'}`}
                      disabled={updatingId === id}
                      onClick={() => handleToggleAvailability(doc)}
                    >
                      {updatingId === id
                        ? 'Updating...'
                        : isAvailable
                          ? 'Available'
                          : 'Unavailable'}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="clinical-card" aria-labelledby="status-update-heading">
          <h2 id="status-update-heading" className="section-heading">
            <Activity size={20} aria-hidden="true" />
            <span>Update Appointment Status</span>
          </h2>

          <form onSubmit={handleManualStatusSubmit} className="clinical-form compact-form">
            <div className="form-group">
              <label htmlFor="manual-appt-id">Appointment ID or Number</label>
              <input
                id="manual-appt-id"
                type="text"
                required
                value={manualApptId}
                onChange={(e) => setManualApptId(e.target.value)}
                placeholder="Paste appointment ID or number (e.g. MS-...)"
              />
            </div>

            <div className="form-group">
              <label htmlFor="manual-status-select">New Status</label>
              <select
                id="manual-status-select"
                value={manualStatus}
                onChange={(e) => setManualStatus(e.target.value)}
              >
                {APPOINTMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn-primary" disabled={Boolean(updatingId)}>
              Update Status
            </button>
          </form>

          {appointments.length > 0 && (
            <div className="panel-appointments">
              <h3 className="card-title">Recent Appointments</h3>
              <ul className="doctor-list">
                {appointments.map((appt) => {
                  const id = appt._id || appt.id;
                  return (
                    <li key={id} className="doctor-row">
                      <div>
                        <p className="card-title mono-text">{appt.appointmentNumber || id}</p>
                        <p className="small-label">
                          {appt.timeSlot} · {appt.visitType} · Current: {appt.status}
                        </p>
                      </div>
                      <select
                        aria-label={`Update status for appointment ${appt.appointmentNumber || id}`}
                        value={appt.status}
                        disabled={updatingId === id}
                        onChange={(e) => handleStatusUpdate(id, e.target.value)}
                      >
                        {APPOINTMENT_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
