const crypto = require('crypto');

function generateAppointmentNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MS-${date}-${suffix}`;
}

module.exports = generateAppointmentNumber;
