import { query } from '../config/database.js';

export const resetRepository = {
  async create({ userId, codeHash, expiresAt }) {
    await query('UPDATE password_resets SET used = 1 WHERE user_id = ?', [userId]);
    await query('INSERT INTO password_resets (user_id, code_hash, expires_at) VALUES (?, ?, ?)', [
      userId, codeHash, expiresAt,
    ]);
  },

  async findActive(userId) {
    const rows = await query(
      'SELECT * FROM password_resets WHERE user_id = ? AND used = 0 AND expires_at > ? ORDER BY id DESC LIMIT 1',
      [userId, Date.now()],
    );
    return rows[0] || null;
  },

  async addAttempt(id) {
    await query('UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?', [id]);
  },

  async markUsed(id) {
    await query('UPDATE password_resets SET used = 1 WHERE id = ?', [id]);
  },
};
