const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');

router.post('/', optionalAuth, reservationController.createReservation);
router.get('/', authenticateToken, reservationController.getReservations);

module.exports = router;
