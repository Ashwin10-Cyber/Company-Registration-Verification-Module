const jwt = require('jsonwebtoken');
exports.signJwt = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '90d' });
};
exports.verifyJwt = (token) => jwt.verify(token, process.env.JWT_SECRET);
