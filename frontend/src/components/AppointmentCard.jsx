import { Calendar, Clock, Video, MapPin, Hash, XCircle, Stethoscope } from 'lucide-react';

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

export default function AppointmentCard({ appointment, onCancel, cancellingId }) {
  const id = appointment._id || appointment.id;
  const status = appointment.status || 'Booked';
  const isVideo = appointment.visitType?.toLowerCase() === 'video';
  const isCancellable = status !== 'Completed' && status !== 'Cancelled';
  const isCancelling = cancellingId === id;

  const doctorName =
    appointment.doctor?.name ||
    appointment.doctorId?.name ||
    appointment.doctorName ||
    'Assigned Doctor';

  const specialization =
    appointment.doctor?.specialization ||
    appointment.doctorId?.specialization ||
    appointment.specialization ||
    'General Consultation';

  const fee = appointment.fee ?? appointment.consultationFee ?? 0;
  const appointmentNumber = appointment.appointmentNumber || id;

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <div className="appointment-doc-info">
          <div className="doc-avatar" aria-hidden="true">
            <Stethoscope size={18} />
          </div>
          <div>
            <h3 className="card-title">{doctorName}</h3>
            <p className="doc-specialization">{specialization}</p>
          </div>
        </div>

        <div className="badge-group">
          {isVideo && (
            <span className="video-tag">
              <Video size={12} aria-hidden="true" />
              VIDEO
            </span>
          )}
          <span className={`status-badge ${STATUS_CLASS_MAP[status] || 'status-booked'}`}>
            {status}
          </span>
        </div>
      </div>

      <dl className="appointment-meta">
        <div className="meta-item">
          <dt>
            <Hash size={14} aria-hidden="true" />
            <span>Appt No.</span>
          </dt>
          <dd className="mono-text">{appointmentNumber}</dd>
        </div>

        <div className="meta-item">
          <dt>
            <Calendar size={14} aria-hidden="true" />
            <span>Date</span>
          </dt>
          <dd>{formatDate(appointment.date)}</dd>
        </div>

        <div className="meta-item">
          <dt>
            <Clock size={14} aria-hidden="true" />
            <span>Time Slot</span>
          </dt>
          <dd>{appointment.timeSlot || 'N/A'}</dd>
        </div>

        <div className="meta-item">
          <dt>
            {isVideo ? <Video size={14} aria-hidden="true" /> : <MapPin size={14} aria-hidden="true" />}
            <span>Visit Type</span>
          </dt>
          <dd>{isVideo ? 'Video Consultation' : 'In-person Visit'}</dd>
        </div>
      </dl>

      <div className="appointment-card-footer">
        <div className="fee-display">
          <span className="small-label">Consultation Fee</span>
          <strong className="fee-amount">₹{fee}</strong>
        </div>

        {isCancellable && onCancel && (
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(id)}
            disabled={isCancelling}
          >
            <XCircle size={15} aria-hidden="true" />
            <span>{isCancelling ? 'Cancelling...' : 'Cancel'}</span>
          </button>
        )}
      </div>
    </article>
  );
}
