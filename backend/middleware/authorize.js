const AppError = require('../utils/AppError');

function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('You are not authorized to perform this action', 403));
    }
    return next();
  };
}

module.exports = authorize;
