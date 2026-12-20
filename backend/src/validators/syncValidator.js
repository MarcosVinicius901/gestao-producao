import { AppError } from '../utils/AppError.js';
import { MESSAGES } from '../constants/messages.js';
import { SYNC_MODELS } from '../models/syncModels.js';
import { LIMITS } from '../constants/strings.js';

export const validatePush = (body = {}) => {
  const changes = body.changes;
  if (!changes || typeof changes !== 'object') throw new AppError(MESSAGES.invalidPayload, 422, 'INVALID_PAYLOAD');
  const clean = {};
  for (const [table, rows] of Object.entries(changes)) {
    if (!SYNC_MODELS[table]) continue; // ignora tabelas desconhecidas
    if (!Array.isArray(rows)) throw new AppError(MESSAGES.invalidPayload, 422, 'INVALID_PAYLOAD');
    if (rows.length > LIMITS.pushBatchMax) throw new AppError('Lote grande demais.', 413, 'BATCH_TOO_LARGE');
    clean[table] = rows.filter((row) => row && typeof row.id === 'string' && row.id.length > 0 && row.id.length <= 36);
  }
  return clean;
};

export const validatePull = (query = {}) => {
  const since = Number(query.since ?? 0);
  return { since: Number.isFinite(since) && since >= 0 ? since : 0 };
};
