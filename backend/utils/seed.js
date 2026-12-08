require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

async function seed() {
  await connectDB();

  const doctorData = [
    { name: 'Dr. Aarav Shah', email: 'aarav@medislot.test', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Meera Patel', email: 'meera@medislot.test', specialization: 'Dermatology', consultationFee: 600, isAvailable: true },
    { name: 'Dr. Kabir Rao', email: 'kabir@medislot.test', specialization: 'Neurology', consultationFee: 1000, isAvailable: false }
  ];

  const slots = ['09:00 AM', '09:30 AM', '10:00 AM', '02:00 PM', '02:30 PM', '03:00 PM'];

  for (const data of doctorData) {
    const password = await bcrypt.hash('Doctor123', 12);
    let user = await User.findOne({ email: data.email });
    if (user) {
      user.name = data.name;
      user.role = 'doctor';
      await user.save();
    } else {
      user = await User.create({
        name: data.name,
        email: data.email,
        password,
        role: 'doctor'
      });
    }

    let doctor = await Doctor.findOne({ name: data.name });
    if (doctor) {
      doctor.userId = user._id;
      doctor.specialization = data.specialization;
      doctor.consultationFee = data.consultationFee;
      doctor.isAvailable = data.isAvailable;
      doctor.available = data.isAvailable;
      doctor.availableSlots = data.isAvailable ? slots : [];
      await doctor.save();
    } else {
      await Doctor.create({
        userId: user._id,
        name: data.name,
        specialization: data.specialization,
        consultationFee: data.consultationFee,
        isAvailable: data.isAvailable,
        available: data.isAvailable,
        availableSlots: data.isAvailable ? slots : []
      });
    }
  }

  console.log('Seed complete. Doctor password for all accounts: Doctor123');
  process.exit(0);
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
