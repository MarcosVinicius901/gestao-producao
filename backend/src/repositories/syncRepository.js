import { query, getPool } from '../config/database.js';
import { SYNC_MODELS } from '../models/syncModels.js';

const COMMON = ['id', 'user_id', 'created_at', 'updated_at', 'deleted', 'synced_at'];

const q = (name) => `\`${name}\``;

/** Converte a linha recebida do app em valores seguros para a tabela. */
const sanitizeRow = (table, row) => {
  const model = SYNC_MODELS[table];
  const clean = {
    id: String(row.id),
    created_at: Number(row.created_at) || 0,
    updated_at: Number(row.updated_at) || 0,
    deleted: row.deleted ? 1 : 0,
  };
  for (const [column, def] of Object.entries(model)) {
    const value = row[column];
    if (value === undefined || value === null || value === '') {
      const required = def.sql.includes('NOT NULL');
      if (def.kind === 'text') clean[column] = required ? '' : null;
      else clean[column] = required ? 0 : null;
      continue;
    }
    clean[column] = def.kind === 'text' ? String(value) : Number(value) || 0;
  }
  return clean;
};

export const syncRepository = {
  /**
   * Grava as linhas do app. Em caso de conflito vale a alteração mais recente (updated_at).
   * Retorna os ids aceitos.
   */
  async upsertMany(userId, table, rows, syncedAt) {
    if (!rows.length) return;
    const model = SYNC_MODELS[table];
    const dataColumns = Object.keys(model);
    const insertColumns = ['id', 'user_id', ...dataColumns, 'created_at', 'updated_at', 'deleted', 'synced_at'];

    const updateColumns = [...dataColumns, 'created_at', 'deleted'];
    const updates = [
      ...updateColumns.map((c) => `${q(c)} = IF(VALUES(updated_at) >= updated_at, VALUES(${q(c)}), ${q(c)})`),
      // synced_at e updated_at por último: os testes acima usam o updated_at antigo.
      'synced_at = IF(VALUES(updated_at) >= updated_at, VALUES(synced_at), synced_at)',
      'updated_at = IF(VALUES(updated_at) >= updated_at, VALUES(updated_at), updated_at)',
    ].join(', ');

    const values = rows.map((raw) => {
      const row = sanitizeRow(table, raw);
      return insertColumns.map((c) => {
        if (c === 'user_id') return userId;
        if (c === 'synced_at') return syncedAt;
        return row[c];
      });
    });

    const sql = `INSERT INTO ${q(table)} (${insertColumns.map(q).join(', ')}) VALUES ? ON DUPLICATE KEY UPDATE ${updates}`;
    await getPool().query(sql, [values]);
  },

  async findChanged(userId, table, since, limit) {
    const columns = [...COMMON.filter((c) => c !== 'user_id'), ...Object.keys(SYNC_MODELS[table])];
    return query(
      `SELECT ${columns.map(q).join(', ')} FROM ${q(table)}
       WHERE user_id = ? AND synced_at > ? ORDER BY synced_at ASC LIMIT ?`,
      [userId, since, limit],
    );
  },

  async removeAllFromUser(userId) {
    for (const table of Object.keys(SYNC_MODELS)) {
      await query(`DELETE FROM ${q(table)} WHERE user_id = ?`, [userId]);
    }
  },
};
