const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const generateAppointmentNumber = require('../utils/generateAppointmentNumber');
const appointmentEvents = require('../events/appointmentEvents');

async function getDoctorForUser(userId) {
  const user = await User.findById(userId);
  if (!user) return null;

  if (mongoose.Types.ObjectId.isValid(userId)) {
    const linkedDoctor = await Doctor.findOne({ userId: userId });
    if (linkedDoctor) return linkedDoctor;
  }

  const escapedName = user.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Doctor.findOne({ name: { $regex: `^${escapedName}$`, $options: 'i' } });
}

exports.createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      throw new AppError('Invalid doctorId', 400);
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) throw new AppError('Doctor not found', 404);

    const available = doctor.isAvailable !== false && doctor.available !== false;
    if (!available) throw new AppError('Doctor is currently unavailable', 409);

    if (Array.isArray(doctor.availableSlots) && doctor.availableSlots.length > 0 &&
        !doctor.availableSlots.includes(timeSlot)) {
      throw new AppError('Selected time slot is not available', 400);
    }

    const existing = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'Cancelled' }
    });
    if (existing) throw new AppError('This appointment slot is already booked', 409);

    const fee = visitType === 'video'
      ? Math.round(Number(doctor.consultationFee) * 0.8)
      : Number(doctor.consultationFee);

    let appointment;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const appointmentNo = generateAppointmentNumber();
        appointment = await Appointment.create({
          appointmentNo,
          appointmentNumber: appointmentNo,
          patientId: req.user.id,
          doctorId,
          date,
          timeSlot,
          visitType,
          fee,
          status: 'Booked'
        });
        break;
      } catch (error) {
        if (error.code !== 11000 || attempt === 2) throw error;
      }
    }

    await appointment.populate([
      { path: 'doctorId', select: 'name specialization consultationFee isAvailable available availableSlots' },
      { path: 'patientId', select: 'name email role' }
    ]);

    try {
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        appointmentId: appointment._id,
        patientEmail: appointment.patientId?.email,
        doctorName: appointment.doctorId?.name
      });
    } catch (eventError) {
      console.error(`[REMINDER] event error: ${eventError.message}`);
    }

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointmentNo: appointment.appointmentNo,
      appointmentNumber: appointment.appointmentNumber,
      appointment
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyAppointments = async (req, res, next) => {
  try {
    let filter;
    if (req.user.role === 'doctor') {
      const doctor = await getDoctorForUser(req.user.id);
      if (!doctor) throw new AppError('Doctor profile not found', 404);
      filter = { doctorId: doctor._id };
    } else {
      filter = { patientId: req.user.id };
    }

    const appointments = await Appointment.find(filter)
      .populate('doctorId', 'name specialization consultationFee isAvailable available')
      .populate('patientId', 'name email role')
      .sort({ date: 1, timeSlot: 1 });

    res.status(200).json({ appointments });
  } catch (error) {
    next(error);
  }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) throw new AppError('Appointment not found', 404);

    if (appointment.patientId.toString() !== req.user.id) {
      throw new AppError('You can only cancel your own appointment', 403);
    }
    if (appointment.status !== 'Booked') {
      throw new AppError('Only booked appointments can be cancelled', 400);
    }

    appointment.status = 'Cancelled';
    await appointment.save();

    res.status(200).json({ message: 'Appointment cancelled successfully', appointment });
  } catch (error) {
    next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const nextStatus = req.body.status;
    const allowed = ['Checked-in', 'In-consultation', 'Completed'];
    if (!allowed.includes(nextStatus)) {
      throw new AppError('Status must be Checked-in, In-consultation or Completed', 400);
    }

    const identifier = String(req.params.id || '').trim();
    const query = mongoose.Types.ObjectId.isValid(identifier)
      ? Appointment.findById(identifier)
      : Appointment.findOne({
          $or: [{ appointmentNumber: identifier }, { appointmentNo: identifier }]
        });

    const appointment = await query.populate('doctorId');
    if (!appointment) throw new AppError('Appointment not found', 404);

    const doctor = await getDoctorForUser(req.user.id);
    const appointmentDoctorId = appointment.doctorId?._id || appointment.doctorId;
    if (!doctor || !appointmentDoctorId || appointmentDoctorId.toString() !== doctor._id.toString()) {
      throw new AppError('You can only update appointments assigned to you', 403);
    }

    const forward = {
      'Booked': 'Checked-in',
      'Checked-in': 'In-consultation',
      'In-consultation': 'Completed'
    };

    if (!forward[appointment.status] || forward[appointment.status] !== nextStatus) {
      throw new AppError(`Invalid status transition from ${appointment.status} to ${nextStatus}`, 409);
    }

    appointment.status = nextStatus;
    await appointment.save();

    res.status(200).json({ message: 'Appointment status updated', appointment });
  } catch (error) {
    next(error);
  }
};
