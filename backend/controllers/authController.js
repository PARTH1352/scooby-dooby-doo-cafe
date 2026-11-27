const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');
const logger = require('../utils/logger');
const { getJwtSecret } = require('../middleware/authMiddleware');
const { isValidEmail, isValidPhone, sanitizeString } = require('../utils/validators');

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function formatUserResponse(user) {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    created_at: user.created_at
  };
}

exports.register = async (req, res) => {
  try {
    const fullName = sanitizeString(req.body.full_name);
    const email = sanitizeString(req.body.email).toLowerCase();
    const phone = sanitizeString(req.body.phone);
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const confirmPassword =
      typeof req.body.confirm_password === 'string' ? req.body.confirm_password : '';

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, phone, and password are required.'
      });
    }

    if (fullName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 2 characters long.'
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number (10-15 digits).'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.'
      });
    }

    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const inserted = await db.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role, is_demo)
       VALUES ($1, $2, $3, $4, 'customer', FALSE)
       RETURNING id, full_name, email, phone, role, created_at`,
      [fullName, email, phone, passwordHash]
    );

    const newUser = inserted.rows[0];
    const token = generateToken(newUser);
    logger.info('AUTH', `New customer registered: ${email}`);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: formatUserResponse(newUser)
    });
  } catch (err) {
    logger.error('AUTH', `Registration error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Unable to register account right now.'
    });
  }
};

exports.login = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      logger.info('AUTH', `Failed login attempt (unknown email): ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      logger.info('AUTH', `Failed login attempt (wrong password): ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user);
    logger.info('AUTH', `Login successful for ${email} (${user.role})`);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUserResponse(user)
    });
  } catch (err) {
    logger.error('AUTH', `Login error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Unable to log in right now.'
    });
  }
};

exports.adminLogin = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Admin email and password are required.'
      });
    }

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || user.role !== 'admin') {
      logger.info('AUTH', `Unauthorized admin login attempt: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials.'
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      logger.info('AUTH', `Failed admin password check: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials.'
      });
    }

    const token = generateToken(user);
    logger.info('AUTH', `Admin login successful: ${email}`);

    return res.json({
      success: true,
      message: 'Administrator login successful.',
      token,
      user: formatUserResponse(user)
    });
  } catch (err) {
    logger.error('AUTH', `Admin login error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Unable to log in right now.'
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    const user = result.rows[0];

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.'
      });
    }

    return res.json({
      success: true,
      user: formatUserResponse(user)
    });
  } catch (err) {
    logger.error('AUTH', `Get profile error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile.'
    });
  }
};
