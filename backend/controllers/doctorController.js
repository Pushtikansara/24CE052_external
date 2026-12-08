const Doctor = require('../models/Doctor');
const User = require('../models/User');
const AppError = require('../utils/AppError');

exports.getDoctors = async (_req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    res.status(200).json({ doctors });
  } catch (error) {
    next(error);
  }
};

exports.updateAvailability = async (req, res, next) => {
  try {
    if (typeof req.body.isAvailable !== 'boolean' && typeof req.body.available !== 'boolean') {
      throw new AppError('isAvailable (or available) must be a boolean', 400);
    }

    const isAvailable =
      typeof req.body.isAvailable === 'boolean' ? req.body.isAvailable : req.body.available;

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) throw new AppError('Doctor not found', 404);

    const user = await User.findById(req.user.id);
    const isOwner = doctor.userId && doctor.userId.toString() === req.user.id;
    const isNameMatch = user && doctor.name.toLowerCase() === user.name.toLowerCase();
    if (!isOwner && !isNameMatch) {
      throw new AppError('You can only update your own availability', 403);
    }

    doctor.isAvailable = isAvailable;
    doctor.available = isAvailable;
    await doctor.save();

    res.status(200).json({ message: 'Doctor availability updated', doctor });
  } catch (error) {
    next(error);
  }
};
