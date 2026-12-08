const Doctor = require('../models/Doctor');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { doctorsCache, DOCTOR_LIST_CACHE_KEY, clearDoctorsCache } = require('../utils/cache');

exports.getDoctors = async (_req, res, next) => {
  try {
    const cachedDoctors = doctorsCache.get(DOCTOR_LIST_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ doctors: cachedDoctors });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    doctorsCache.set(DOCTOR_LIST_CACHE_KEY, doctors, 60);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ doctors });
  } catch (error) {
    return next(error);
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
    clearDoctorsCache();

    res.set('X-Cache', 'INVALIDATED');
    res.status(200).json({ message: 'Doctor availability updated', doctor });
  } catch (error) {
    next(error);
  }
};
