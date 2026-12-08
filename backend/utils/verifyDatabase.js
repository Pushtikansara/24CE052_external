require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
require('../models/User');
require('../models/Doctor');
require('../models/Appointment');

async function verifyDatabase() {
  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;
  console.log(`MongoDB connected: ${mongoose.connection.host}/${db.databaseName}`);

  const existing = await db.listCollections({}, { nameOnly: true }).toArray();
  const names = new Set(existing.map((item) => item.name));

  for (const name of ['users', 'doctors', 'appointments']) {
    if (!names.has(name)) {
      await db.createCollection(name);
      console.log(`Created missing collection: ${name}`);
    } else {
      console.log(`Collection verified: ${name}`);
    }
  }

  await Promise.all([
    mongoose.model('User').init(),
    mongoose.model('Doctor').init(),
    mongoose.model('Appointment').init()
  ]);

  console.log('Mongoose models verified: User, Doctor, Appointment');
  await mongoose.disconnect();
}

verifyDatabase().catch((error) => {
  console.error(`Database verification failed: ${error.message}`);
  process.exit(1);
});
