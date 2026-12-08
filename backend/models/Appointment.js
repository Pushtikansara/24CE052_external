const mongoose = require('mongoose');

function toUTCMidnight(value) {
  if (value === null || value === undefined || value === '') return value;

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day));
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required'],
      unique: true,
      sparse: true,
      trim: true,
      maxlength: [40, 'Appointment number cannot exceed 40 characters']
    },
    appointmentNumber: {
      type: String,
      unique: true,
      trim: true,
      index: true,
      maxlength: [40, 'Appointment number cannot exceed 40 characters']
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient is required'],
      index: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor is required'],
      index: true
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
      set: toUTCMidnight
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      trim: true,
      maxlength: [30, 'Time slot cannot exceed 30 characters']
    },
    visitType: {
      type: String,
      enum: {
        values: ['in-person', 'video'],
        message: 'Visit type must be in-person or video'
      },
      required: [true, 'Visit type is required']
    },
    fee: {
      type: Number,
      required: [true, 'Fee is required'],
      min: [0, 'Fee cannot be negative'],
      max: [1000000, 'Fee cannot exceed 1000000']
    },
    status: {
      type: String,
      enum: {
        values: ['Booked', 'Checked-in', 'In-consultation', 'Completed', 'Cancelled'],
        message: 'Invalid appointment status'
      },
      default: 'Booked',
      required: [true, 'Status is required']
    }
  },
  { timestamps: true }
);

appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    name: 'active_appointment_slot_unique',
    unique: true,
    partialFilterExpression: {
      status: { $in: ['Booked', 'Checked-in', 'In-consultation', 'Completed'] }
    }
  }
);
appointmentSchema.index({ patientId: 1, date: -1 });

appointmentSchema.pre('validate', function synchronizeAppointmentNumbers(next) {
  if (!this.appointmentNo && this.appointmentNumber) {
    this.appointmentNo = this.appointmentNumber;
  } else if (!this.appointmentNumber && this.appointmentNo) {
    this.appointmentNumber = this.appointmentNo;
  }
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);
