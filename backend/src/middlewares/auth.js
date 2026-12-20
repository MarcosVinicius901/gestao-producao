import { verifyToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import { MESSAGES } from '../constants/messages.js';

export const requireAuth = (req, _res, next) => {
  const header = req.headers.authorization || '';
  const [, token] = header.split(' ');
  if (!token) return next(new AppError(MESSAGES.unauthorized, 401, 'UNAUTHORIZED'));
  try {
    const payload = verifyToken(token);
    if (payload.purpose) throw new Error('token de finalidade diferente');
    req.userId = payload.sub;
    return next();
  } catch {
    return next(new AppError(MESSAGES.tokenInvalid, 401, 'TOKEN_INVALID'));
  }
};
