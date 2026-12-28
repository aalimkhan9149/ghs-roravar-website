const jwt = require('jsonwebtoken');
const env = require('../config/env');

const ALLOWED_ROLES = new Set(['principal', 'clerk', 'admin']);

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Please provide a Bearer token.'
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (!decoded || !ALLOWED_ROLES.has(decoded.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions for this action.'
      });
    }
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid authentication token.'
    });
  }
}

module.exports = {
  requireAuth
};
