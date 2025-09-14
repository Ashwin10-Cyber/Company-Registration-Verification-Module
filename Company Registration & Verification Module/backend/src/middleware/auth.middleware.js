const { verifyJwt } = require('../utils/jwt');
exports.authMiddleware = (req, res, next) => {
  const h = req.headers.authorization;
  if (!h) return res.status(401).json({ success: false, message: 'Missing token' });
  const token = h.replace('Bearer ', '');
  try {
    const decoded = verifyJwt(token);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};
