require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const crypto = require('crypto');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

async function ensureTask4() {
  await connectDB();

  await Promise.all([
    User.init(),
    Doctor.init(),
    Appointment.init()
  ]);

  const appointments = await Appointment.find({
    $or: [{ appointmentNo: { $exists: false } }, { appointmentNo: null }, { appointmentNo: '' }]
  });

  for (const appointment of appointments) {
    let number = appointment.appointmentNumber;
    if (!number) {
      const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
      number = `MS-${date}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    }
    appointment.appointmentNo = number;
    appointment.appointmentNumber = number;
    await appointment.save();
  }

  console.log(`Task 4 indexes initialized; backfilled ${appointments.length} appointment number(s).`);
  process.exit(0);
}

ensureTask4().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
