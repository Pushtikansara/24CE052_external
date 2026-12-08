import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCheck,
  Calendar,
  Clock,
  Video,
  MapPin,
  Hash,
  User,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

const NEXT_STATUS_MAP = {
  Booked: 'Checked-in',
  'Checked-in': 'In-consultation',
  'In-consultation': 'Completed',
};

const STATUS_CLASS_MAP = {
  Booked: 'status-booked',
  'Checked-in': 'status-checked-in',
  'In-consultation': 'status-in-consultation',
  Completed: 'status-completed',
  Cancelled: 'status-cancelled',
};

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function findLoggedInDoctor(doctors, user) {
  if (!Array.isArray(doctors) || !user) return null;
  const userId = user._id || user.id;
  const userName = user.name?.trim().toLowerCase();

  return (
    doctors.find((doc) => {
      const docUserId = doc.userId?._id || doc.userId;
      if (userId && docUserId && String(docUserId) === String(userId)) {
        return true;
      }
      if (userName && doc.name?.trim().toLowerCase() === userName) {
        return true;
      }
      return false;
    }) || null
  );
}

export default function DoctorPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [updatingApptId, setUpdatingApptId] = useState(null);

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate('/', { replace: true });
  }, [logout, navigate]);

  const loadPanelData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [doctorsRes, apptsRes] = await Promise.all([
        apiClient.get('/doctors'),
        apiClient.get('/appointments/my'),
      ]);

      const docList = Array.isArray(doctorsRes.data)
        ? doctorsRes.data
        : doctorsRes.data?.doctors || doctorsRes.data?.data || [];
      setDoctorProfile(findLoggedInDoctor(docList, user));

      const apptList = Array.isArray(apptsRes.data)
        ? apptsRes.data
        : apptsRes.data?.appointments || apptsRes.data?.data || [];
      setAppointments(apptList);
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.response?.data?.message || 'Failed to load doctor panel data.');
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized, user]);

  useEffect(() => {
    loadPanelData();
  }, [loadPanelData]);

  const handleToggleAvailability = async () => {
    if (!doctorProfile?._id) return;
    const currentAvailable =
      doctorProfile.isAvailable !== false && doctorProfile.available !== false;
    const nextAvailable = !currentAvailable;

    setError('');
    setActionMsg('');
    setTogglingAvailability(true);

    try {
      const response = await apiClient.patch(`/doctors/${doctorProfile._id}`, {
        isAvailable: nextAvailable,
        available: nextAvailable,
      });

      const updatedDoctor = response.data?.doctor || {
        ...doctorProfile,
        isAvailable: nextAvailable,
        available: nextAvailable,
      };
      setDoctorProfile(updatedDoctor);
      setActionMsg(
        `Availability updated to ${nextAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.response?.data?.message || 'Failed to update availability.');
    } finally {
      setTogglingAvailability(false);
    }
  };

  const handleNextStatus = async (appointmentMongoId, nextStatus) => {
    setError('');
    setActionMsg('');
    setUpdatingApptId(appointmentMongoId);

    try {
      const response = await apiClient.patch(
        `/appointments/${appointmentMongoId}/status`,
        { status: nextStatus }
      );
      const updated = response.data?.appointment;

      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === appointmentMongoId
            ? { ...appt, status: updated?.status || nextStatus }
            : appt
        )
      );
      setActionMsg(`Appointment status updated to "${nextStatus}".`);
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.response?.data?.message || 'Failed to update appointment status.');
    } finally {
      setUpdatingApptId(null);
    }
  };

  const isDoctorAvailable =
    doctorProfile?.isAvailable !== false && doctorProfile?.available !== false;

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Manage your consultation availability and advance assigned patient visits.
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

      <section className="clinical-card doctor-profile-card" aria-labelledby="profile-heading">
        <div className="doctor-profile-header">
          <div>
            <h2 id="profile-heading" className="section-heading">
              <UserCheck size={20} aria-hidden="true" />
              <span>My Profile &amp; Availability</span>
            </h2>

            {loading ? (
              <p className="empty-hint">Loading your doctor profile...</p>
            ) : doctorProfile ? (
              <div className="doctor-profile-details">
                <p className="card-title">{doctorProfile.name}</p>
                <p className="page-subtitle">
                  {doctorProfile.specialization} · Consultation Fee: ₹
                  {doctorProfile.consultationFee ?? 0}
                </p>
              </div>
            ) : (
              <p className="empty-hint">
                No linked doctor profile found for {user?.name || 'this account'}.
              </p>
            )}
          </div>

          {doctorProfile && (
            <div className="availability-action">
              <span className="small-label">Current Status</span>
              <button
                type="button"
                className={`btn-toggle ${isDoctorAvailable ? 'is-available' : 'is-unavailable'}`}
                disabled={togglingAvailability}
                onClick={handleToggleAvailability}
              >
                {togglingAvailability
                  ? 'Updating...'
                  : isDoctorAvailable
                    ? 'Available'
                    : 'Unavailable'}
              </button>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="assigned-appointments-heading" className="assigned-section">
        <h2 id="assigned-appointments-heading" className="section-heading">
          <ClipboardList size={20} aria-hidden="true" />
          <span>Assigned Appointments ({appointments.length})</span>
        </h2>

        {loading ? (
          <div className="loading-state" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading assigned appointments...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="empty-state clinical-card">
            <ClipboardList size={36} className="empty-icon" aria-hidden="true" />
            <h3 className="card-title">No assigned appointments</h3>
            <p className="page-subtitle">
              Appointments booked with you will appear here.
            </p>
          </div>
        ) : (
          <div className="appointments-grid">
            {appointments.map((appt) => {
              const apptId = appt._id;
              const apptNumber = appt.appointmentNumber || appt.appointmentNo || apptId;
              const patientName = appt.patientId?.name || appt.patient?.name || 'Patient';
              const patientEmail = appt.patientId?.email || appt.patient?.email || '';
              const isVideo = appt.visitType?.toLowerCase() === 'video';
              const nextStatus = NEXT_STATUS_MAP[appt.status];
              const isFinalized = appt.status === 'Completed' || appt.status === 'Cancelled';
              const isUpdating = updatingApptId === apptId;

              return (
                <article key={apptId} className="appointment-card">
                  <div className="appointment-card-header">
                    <div className="appointment-doc-info">
                      <div className="doc-avatar" aria-hidden="true">
                        <User size={18} />
                      </div>
                      <div>
                        <h3 className="card-title">{patientName}</h3>
                        {patientEmail && <p className="doc-specialization">{patientEmail}</p>}
                      </div>
                    </div>

                    <div className="badge-group">
                      {isVideo && (
                        <span className="video-tag">
                          <Video size={12} aria-hidden="true" />
                          VIDEO
                        </span>
                      )}
                      <span
                        className={`status-badge ${STATUS_CLASS_MAP[appt.status] || 'status-booked'}`}
                      >
                        {appt.status}
                      </span>
                    </div>
                  </div>

                  <dl className="appointment-meta">
                    <div className="meta-item">
                      <dt>
                        <Hash size={14} aria-hidden="true" />
                        <span>Appt No.</span>
                      </dt>
                      <dd className="mono-text">{apptNumber}</dd>
                    </div>

                    <div className="meta-item">
                      <dt>
                        <Calendar size={14} aria-hidden="true" />
                        <span>Date</span>
                      </dt>
                      <dd>{formatDate(appt.date)}</dd>
                    </div>

                    <div className="meta-item">
                      <dt>
                        <Clock size={14} aria-hidden="true" />
                        <span>Time Slot</span>
                      </dt>
                      <dd>{appt.timeSlot || 'N/A'}</dd>
                    </div>

                    <div className="meta-item">
                      <dt>
                        {isVideo ? (
                          <Video size={14} aria-hidden="true" />
                        ) : (
                          <MapPin size={14} aria-hidden="true" />
                        )}
                        <span>Visit Type</span>
                      </dt>
                      <dd>{isVideo ? 'Video Consultation' : 'In-person Visit'}</dd>
                    </div>
                  </dl>

                  <div className="appointment-card-footer">
                    <div className="fee-display">
                      <span className="small-label">Consultation Fee</span>
                      <strong className="fee-amount">₹{appt.fee ?? 0}</strong>
                    </div>

                    {isFinalized || !nextStatus ? (
                      <button type="button" className="btn-secondary" disabled>
                        {appt.status === 'Cancelled' ? 'Cancelled' : 'Completed'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary btn-next-status"
                        disabled={isUpdating}
                        onClick={() => handleNextStatus(apptId, nextStatus)}
                      >
                        <span>{isUpdating ? 'Updating...' : `Next: ${nextStatus}`}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
