const NodeCache = require('node-cache');

const doctorsCache = new NodeCache({ stdTTL: 60, checkperiod: 20, useClones: true });
const DOCTOR_LIST_CACHE_KEY = 'doctors:all';

function clearDoctorsCache() {
  doctorsCache.del(DOCTOR_LIST_CACHE_KEY);
}

module.exports = {
  doctorsCache,
  DOCTOR_LIST_CACHE_KEY,
  clearDoctorsCache
};
