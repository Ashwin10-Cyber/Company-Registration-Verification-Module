const createError = require('http-errors');
const bcrypt = require('bcrypt');
const { getPool } = require('../config/db');
const { signJwt } = require('../utils/jwt');
const admin = require('../config/firebase');
const nodemailer = require('nodemailer');

exports.register = async (req, res, next) => {
  try {
    const { email, password, full_name, gender, mobile_no, signup_type } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO users (email, password, full_name, gender, mobile_no, signup_type) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [email, hashed, full_name, gender, mobile_no, signup_type || 'e']
    );
    // generate firebase user for email/password
    try {
      await admin.auth().createUser({ email, password, displayName: full_name, phoneNumber: mobile_no });
    } catch (e) {
      // ignore if already exists
    }
    res.json({ success: true, message: 'User registered successfully. Please verify mobile OTP.', data: { user_id: result.rows[0].id } });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const pool = getPool();
    const r = await pool.query('SELECT id, password, is_email_verified, is_mobile_verified FROM users WHERE email = $1', [email]);
    if (r.rows.length === 0) throw createError(401, 'Invalid credentials');
    const user = r.rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw createError(401, 'Invalid credentials');
    const token = signJwt({ userId: user.id });
    res.json({ success: true, token, emailVerified: user.is_email_verified, mobileVerified: user.is_mobile_verified });
  } catch (err) {
    next(err);
  }
};

exports.verifyEmail = async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ success: false, message: 'email required' });
    const link = await admin.auth().generateEmailVerificationLink(email);
    // For demo: return link so you can open it. In prod you'd send via email.
    res.json({ success: true, message: 'Email verification link generated', link });
  } catch (err) { next(err); }
};

exports.verifyMobile = async (req, res, next) => {
  try {
    const { phoneNumber, idToken } = req.body;
    if (!phoneNumber || !idToken) return res.status(400).json({ success: false, message: 'phoneNumber and idToken required' });
    // Verify the ID token from Firebase client after OTP sign-in
    const decoded = await admin.auth().verifyIdToken(idToken);
    if (decoded && decoded.phone_number === phoneNumber) {
      const pool = getPool();
      await pool.query('UPDATE users SET is_mobile_verified = true WHERE mobile_no = $1', [phoneNumber]);
      return res.json({ success: true, message: 'Mobile verified' });
    }
    return res.status(400).json({ success: false, message: 'Verification failed' });
  } catch (err) { next(err); }
};
