const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { getDoctors, updateAvailability } = require('../controllers/doctorController');

const router = express.Router();

router.get('/', authGuard, getDoctors);
router.patch('/:id', authGuard, authorize('doctor'), updateAvailability);

module.exports = router;
