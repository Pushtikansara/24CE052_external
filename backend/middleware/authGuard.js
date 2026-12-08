const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

function authGuard(req, _res, next) {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new AppError('Authentication token is required', 401));
  }

  const token = authorization.slice(7).trim();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (_error) {
    return next(new AppError('Invalid or expired token', 401));
  }
}

module.exports = authGuard;
