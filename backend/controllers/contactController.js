const db = require('../database/db');
const logger = require('../utils/logger');
const { isValidEmail, isValidPhone, sanitizeString } = require('../utils/validators');

exports.submitContactMessage = async (req, res) => {
  try {
    const name = sanitizeString(req.body.name);
    const email = sanitizeString(req.body.email).toLowerCase();
    const phone = sanitizeString(req.body.phone);
    const subject = sanitizeString(req.body.subject);
    const message = sanitizeString(req.body.message);

    if (!name || !email || !phone || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone, subject, and message are all required.'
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

    if (message.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Message must be at least 10 characters long.'
      });
    }

    const result = await db.query(
      `INSERT INTO contact_messages (name, email, phone, subject, message, is_read, is_demo)
       VALUES ($1, $2, $3, $4, $5, FALSE, FALSE)
       RETURNING *`,
      [name, email, phone, subject, message]
    );

    const saved = result.rows[0];
    logger.info('CONTACT', `Contact message received from ${email} (${subject})`);

    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Your message has been saved.',
      contactMessage: {
        ...saved,
        is_read: Boolean(saved.is_read),
        is_demo: Boolean(saved.is_demo)
      }
    });
  } catch (err) {
    logger.error('CONTACT', `Failed to save contact message: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit contact message.'
    });
  }
};

exports.subscribeNewsletter = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address to subscribe.'
      });
    }

    const existing = await db.query(
      'SELECT id FROM newsletter_subscribers WHERE email = $1',
      [email]
    );

    if (existing.rows.length > 0) {
      return res.json({
        success: true,
        message: 'You are already subscribed to the SCOOBY DOOBY DOO Brew Letter!'
      });
    }

    await db.query('INSERT INTO newsletter_subscribers (email) VALUES ($1)', [email]);
    logger.info('NEWSLETTER', `Subscriber added: ${email}`);

    return res.status(201).json({
      success: true,
      message: 'Welcome to the Mystery Brew Club! Subscribed successfully.'
    });
  } catch (err) {
    logger.error('NEWSLETTER', `Subscription error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Could not subscribe at the moment.'
    });
  }
};
