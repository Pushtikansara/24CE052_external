const appointmentEvents = require('../events/appointmentEvents');

let registered = false;

function registerReminderListener() {
  if (registered) return;
  registered = true;

  appointmentEvents.on('appointment-booked', (payload) => {
    try {
      const timestamp = new Date().toISOString();
      console.log(`[REMINDER] start ${timestamp} appointment=${payload.appointmentNo}`);

      setTimeout(() => {
        try {
          const doneTimestamp = new Date().toISOString();
          console.log(
            `[REMINDER] done ${doneTimestamp} appointment=${payload.appointmentNo} patient=${payload.patientEmail || 'unknown'}`
          );
        } catch (error) {
          console.error(`[REMINDER] listener error: ${error.message}`);
        }
      }, 2000);
    } catch (error) {
      console.error(`[REMINDER] listener error: ${error.message}`);
    }
  });
}

module.exports = registerReminderListener;
