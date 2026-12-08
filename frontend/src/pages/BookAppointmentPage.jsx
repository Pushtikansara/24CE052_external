import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarPlus, Video, MapPin, CheckCircle2, AlertCircle, IndianRupee } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

const DEFAULT_TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
];

export default function BookAppointmentPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorFetchError, setDoctorFetchError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedNumber, setBookedNumber] = useState('');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    let ignore = false;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorFetchError('');
      try {
        const response = await apiClient.get('/doctors');
        if (ignore) return;
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.doctors || response.data?.data || [];
        setDoctors(list);
      } catch (err) {
        if (ignore) return;
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setDoctorFetchError(
          err.response?.data?.message || 'Unable to load doctors. Please try again later.'
        );
      } finally {
        if (!ignore) setLoadingDoctors(false);
      }
    }

    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, [logout, navigate]);

  const selectedDoctor = doctors.find((doc) => (doc._id || doc.id) === doctorId) || null;

  // Dynamic fee calculation during render: Video consultation = 80% of normal fee
  const baseFee = Number(selectedDoctor?.consultationFee ?? selectedDoctor?.fee ?? 0);
  const calculatedFee = visitType === 'video' ? Math.round(baseFee * 0.8) : baseFee;

  const availableSlots =
    Array.isArray(selectedDoctor?.availableSlots) && selectedDoctor.availableSlots.length > 0
      ? selectedDoctor.availableSlots
      : DEFAULT_TIME_SLOTS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedNumber('');
    setSubmitting(true);

    try {
      const response = await apiClient.post('/appointments', {
        doctorId,
        date,
        timeSlot,
        visitType,
      });

      const apptNo =
        response.data?.appointmentNumber ||
        response.data?.appointment?.appointmentNumber ||
        response.data?.data?.appointmentNumber ||
        response.data?._id ||
        response.data?.appointment?._id ||
        'Confirmed';

      setBookedNumber(String(apptNo));
      setDate('');
      setTimeSlot('');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Could not complete booking. Please verify your selection and try again.';
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Select a specialist, preferred date, time slot, and consultation mode.
          </p>
        </div>
      </div>

      <div className="booking-layout">
        <section className="clinical-card" aria-labelledby="booking-form-heading">
          <h2 id="booking-form-heading" className="section-heading">
            <CalendarPlus size={20} aria-hidden="true" />
            <span>Appointment Details</span>
          </h2>

          {doctorFetchError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{doctorFetchError}</span>
            </div>
          )}

          {submitError && (
            <div className="alert alert-error" role="alert" aria-live="polite">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {bookedNumber && (
            <div className="alert alert-success" role="status" aria-live="polite">
              <CheckCircle2 size={18} aria-hidden="true" />
              <div>
                <strong>Appointment Booked!</strong> Reference Number:{' '}
                <span className="mono-text">{bookedNumber}</span>.{' '}
                <Link to="/my-appointments" className="inline-link">
                  View My Appointments
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="clinical-form">
            <div className="form-group">
              <label htmlFor="doctor-select">
                Select Doctor <span aria-hidden="true" className="required-mark">*</span>
              </label>
              <select
                id="doctor-select"
                name="doctorId"
                required
                disabled={loadingDoctors}
                value={doctorId}
                onChange={(e) => {
                  setDoctorId(e.target.value);
                  setTimeSlot('');
                }}
              >
                <option value="">
                  {loadingDoctors ? 'Loading doctors...' : '-- Choose a doctor --'}
                </option>
                {doctors.map((doc) => {
                  const id = doc._id || doc.id;
                  const fee = doc.consultationFee ?? doc.fee ?? 0;
                  const available = doc.isAvailable !== false && doc.available !== false;
                  return (
                    <option key={id} value={id} disabled={!available}>
                      {doc.name} — {doc.specialization} (₹{fee})
                      {!available ? ' [Unavailable]' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="appointment-date">
                  Appointment Date <span aria-hidden="true" className="required-mark">*</span>
                </label>
                <input
                  id="appointment-date"
                  name="date"
                  type="date"
                  min={today}
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="time-slot-select">
                  Time Slot <span aria-hidden="true" className="required-mark">*</span>
                </label>
                <select
                  id="time-slot-select"
                  name="timeSlot"
                  required
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                >
                  <option value="">-- Select a slot --</option>
                  {availableSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="visit-type-fieldset">
              <legend>
                Visit Type <span aria-hidden="true" className="required-mark">*</span>
              </legend>
              <div className="radio-grid">
                <label className={`radio-card ${visitType === 'in-person' ? 'is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === 'in-person'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <MapPin size={18} aria-hidden="true" />
                  <div>
                    <span className="radio-title">In-person Visit</span>
                    <span className="radio-desc">Standard 100% clinic fee</span>
                  </div>
                </label>

                <label className={`radio-card ${visitType === 'video' ? 'is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === 'video'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <Video size={18} aria-hidden="true" />
                  <div>
                    <span className="radio-title">Video Consultation</span>
                    <span className="radio-desc">80% of normal fee (20% off)</span>
                  </div>
                </label>
              </div>
            </fieldset>

            <button
              type="submit"
              className="btn-primary btn-full"
              disabled={submitting || loadingDoctors}
            >
              {submitting ? 'Confirming Booking...' : 'Confirm Appointment'}
            </button>
          </form>
        </section>

        <aside className="clinical-card fee-summary-card" aria-labelledby="fee-summary-heading">
          <h2 id="fee-summary-heading" className="section-heading">
            <IndianRupee size={20} aria-hidden="true" />
            <span>Fee Summary</span>
          </h2>

          {selectedDoctor ? (
            <div className="fee-breakdown">
              <div className="summary-doctor">
                <p className="card-title">{selectedDoctor.name}</p>
                <p className="small-label">{selectedDoctor.specialization}</p>
              </div>

              <dl className="fee-list">
                <div className="fee-row">
                  <dt>Standard Consultation Fee</dt>
                  <dd>₹{baseFee}</dd>
                </div>
                <div className="fee-row">
                  <dt>Visit Type</dt>
                  <dd>{visitType === 'video' ? 'Video (80%)' : 'In-person (100%)'}</dd>
                </div>
                {visitType === 'video' && (
                  <div className="fee-row discount-row">
                    <dt>Video Discount (20%)</dt>
                    <dd>-₹{baseFee - calculatedFee}</dd>
                  </div>
                )}
                <div className="fee-row total-row">
                  <dt>Total Payable</dt>
                  <dd>₹{calculatedFee}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="empty-hint">
              Select a doctor to preview the consultation fee and video discount.
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
