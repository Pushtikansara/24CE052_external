const AppError = require('../utils/AppError');

function validateAppointment(req, _res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !date || !timeSlot || !visitType) {
    return next(new AppError('doctorId, date, timeSlot and visitType are required', 400));
  }

  if (!['in-person', 'video'].includes(String(visitType).toLowerCase())) {
    return next(new AppError('visitType must be in-person or video', 400));
  }

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return next(new AppError('A valid appointment date is required in YYYY-MM-DD format', 400));
  }

  const [year, month, day] = date.split('-').map(Number);
  const appointmentDate = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(appointmentDate.getTime()) ||
    appointmentDate.getUTCFullYear() !== year ||
    appointmentDate.getUTCMonth() !== month - 1 ||
    appointmentDate.getUTCDate() !== day
  ) {
    return next(new AppError('A valid appointment date is required', 400));
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (appointmentDate < today) {
    return next(new AppError('Appointment date cannot be in the past', 400));
  }

  req.body.visitType = String(visitType).toLowerCase();
  req.body.timeSlot = String(timeSlot).trim();
  req.body.date = appointmentDate;
  next();
}

module.exports = validateAppointment;
