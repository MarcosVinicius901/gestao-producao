import { AppError } from '../utils/AppError.js';
import { MESSAGES } from '../constants/messages.js';

export const notFoundHandler = (_req, _res, next) => next(new AppError(MESSAGES.notFound, 404, 'NOT_FOUND'));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { code: error.code, message: error.message } });
  }
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'TOO_LARGE', message: 'Dados grandes demais.' } });
  }
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: MESSAGES.invalidPayload } });
  }
  if (error.code === 'ER_DUP_ENTRY')
    return res.status(409).json({ error: { code: 'DUPLICATE', message: 'Cadastro já existente.' } });
  console.error(error.code || error.name);
  return res.status(500).json({ error: { code: 'SERVER_ERROR', message: MESSAGES.serverError } });
};
