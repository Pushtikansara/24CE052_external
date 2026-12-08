import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Filter, CalendarPlus, AlertCircle } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const STATUS_OPTIONS = ['All', 'Booked', 'Checked-in', 'In-consultation', 'Completed', 'Cancelled'];
const VISIT_TYPE_OPTIONS = [
  { value: 'All', label: 'All Visit Types' },
  { value: 'in-person', label: 'In-person' },
  { value: 'video', label: 'Video' },
];

export default function MyAppointmentsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate('/', { replace: true });
  }, [logout, navigate]);

  useEffect(() => {
    let ignore = false;

    async function fetchAppointments() {
      setLoading(true);
      setError('');
      try {
        const response = await apiClient.get('/appointments/my');
        if (ignore) return;
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.appointments || response.data?.data || [];
        setAppointments(list);
      } catch (err) {
        if (ignore) return;
        if (err.response?.status === 401) {
          handleUnauthorized();
          return;
        }
        setError(
          err.response?.data?.message || 'Failed to load your appointments. Please try again.'
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchAppointments();
    return () => {
      ignore = true;
    };
  }, [handleUnauthorized]);

  const handleCancelAppointment = async (appointmentId) => {
    setError('');
    setCancellingId(appointmentId);

    try {
      await apiClient.patch(`/appointments/${appointmentId}/cancel`);
      // Update local state without refetching
      setAppointments((prev) =>
        prev.map((appt) =>
          (appt._id || appt.id) === appointmentId ? { ...appt, status: 'Cancelled' } : appt
        )
      );
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(
        err.response?.data?.message || 'Unable to cancel appointment. Please try again.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus = statusFilter === 'All' || appt.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'All' ||
      appt.visitType?.toLowerCase() === visitTypeFilter.toLowerCase();
    return matchesStatus && matchesVisitType;
  });

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            Track your upcoming visits, consultation modes, and booking status.
          </p>
        </div>

        <Link to="/book" className="btn-primary">
          <CalendarPlus size={16} aria-hidden="true" />
          <span>Book New Appointment</span>
        </Link>
      </div>

      <search className="filter-bar clinical-card" aria-label="Filter appointments">
        <div className="filter-title">
          <Filter size={16} aria-hidden="true" />
          <span>Filters</span>
        </div>

        <div className="filter-controls">
          <div className="filter-field">
            <label htmlFor="status-filter">Status</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Statuses' : status}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="visit-type-filter">Visit Type</label>
            <select
              id="visit-type-filter"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </search>

      {error && (
        <div className="alert alert-error" role="alert" aria-live="polite">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading your appointments...</p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <section className="empty-state clinical-card">
          <ClipboardList size={36} className="empty-icon" aria-hidden="true" />
          <h2 className="section-heading">No appointments found</h2>
          <p className="page-subtitle">
            {appointments.length === 0
              ? 'You have not booked any appointments yet.'
              : 'No appointments match the selected status and visit type filters.'}
          </p>
          {appointments.length === 0 && (
            <Link to="/book" className="btn-primary">
              Book Your First Appointment
            </Link>
          )}
        </section>
      ) : (
        <section className="appointments-grid" aria-label="Appointment list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id || appointment.id}
              appointment={appointment}
              onCancel={handleCancelAppointment}
              cancellingId={cancellingId}
            />
          ))}
        </section>
      )}
    </main>
  );
}
