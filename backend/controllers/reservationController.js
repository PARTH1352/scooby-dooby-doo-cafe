const db = require('../database/db');
const logger = require('../utils/logger');
const {
  isValidEmail,
  isValidPhone,
  isFutureOrTodayDate,
  sanitizeString
} = require('../utils/validators');

exports.createReservation = async (req, res) => {
  try {
    const customerName = sanitizeString(req.body.customer_name);
    const email = sanitizeString(req.body.email).toLowerCase();
    const phone = sanitizeString(req.body.phone);
    const reservationDate = sanitizeString(req.body.reservation_date);
    const reservationTime = sanitizeString(req.body.reservation_time);
    const guests = Number(req.body.guests);
    const specialRequest = sanitizeString(req.body.special_request);

    if (!customerName || !email || !phone || !reservationDate || !reservationTime) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone, date, time, and guest count are required.'
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number (10-15 digits).'
      });
    }

    if (!isFutureOrTodayDate(reservationDate)) {
      return res.status(400).json({
        success: false,
        message: 'Reservation date must be today or a future date (YYYY-MM-DD).'
      });
    }

    if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
      return res.status(400).json({
        success: false,
        message: 'Number of guests must be between 1 and 20.'
      });
    }

    const userId = req.user ? req.user.id : null;
    const reservationCode = `RES-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 90)}`;

    const result = await db.query(
      `INSERT INTO reservations (
        reservation_code, user_id, customer_name, email, phone,
        reservation_date, reservation_time, guests, special_request, status, is_demo
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Pending', FALSE)
      RETURNING *`,
      [
        reservationCode,
        userId,
        customerName,
        email,
        phone,
        reservationDate,
        reservationTime,
        guests,
        specialRequest
      ]
    );

    const reservation = result.rows[0];

    logger.info(
      'RESERVATION',
      `Reservation created: ${reservationCode} (${customerName}, ${guests} guests on ${reservationDate} at ${reservationTime})`
    );

    return res.status(201).json({
      success: true,
      message: 'Table reservation submitted successfully!',
      reservation: {
        ...reservation,
        is_demo: Boolean(reservation.is_demo)
      }
    });
  } catch (err) {
    logger.error('RESERVATION', `Reservation error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit table reservation.'
    });
  }
};

exports.getReservations = async (req, res) => {
  try {
    const result =
      req.user.role === 'admin'
        ? await db.query(
            'SELECT * FROM reservations ORDER BY reservation_date DESC, created_at DESC'
          )
        : await db.query(
            `SELECT * FROM reservations
             WHERE user_id = $1 OR LOWER(email) = $2
             ORDER BY reservation_date DESC, created_at DESC`,
            [req.user.id, req.user.email.toLowerCase()]
          );

    return res.json({
      success: true,
      count: result.rows.length,
      reservations: result.rows.map((r) => ({
        ...r,
        is_demo: Boolean(r.is_demo)
      }))
    });
  } catch (err) {
    logger.error('RESERVATION', `Fetch reservations failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve reservations.'
    });
  }
};
