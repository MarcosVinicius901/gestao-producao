import { query } from '../config/database.js';
import { PROFILE_FIELDS } from '../models/userModel.js';

export const userRepository = {
  async findById(id) {
    const rows = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },

  async findByEmail(email) {
    if (!email) return null;
    const rows = await query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    return rows[0] || null;
  },

  async findByPhone(phone) {
    if (!phone) return null;
    const rows = await query('SELECT * FROM users WHERE phone = ? LIMIT 1', [phone]);
    return rows[0] || null;
  },

  async findByLogin({ email, phone }) {
    return email ? this.findByEmail(email) : this.findByPhone(phone);
  },

  async create(user) {
    await query(
      `INSERT INTO users (id, name, phone, email, password_hash, photo, business_name, accepted_terms_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.id, user.name, user.phone, user.email, user.password_hash, user.photo ?? null,
        user.business_name, user.accepted_terms_at, user.created_at, user.updated_at],
    );
  },

  async update(id, fields) {
    const entries = Object.entries(fields).filter(([key]) => PROFILE_FIELDS.includes(key));
    if (!entries.length) return;
    const sets = entries.map(([key]) => `\`${key}\` = ?`).join(', ');
    await query(`UPDATE users SET ${sets}, updated_at = ? WHERE id = ?`, [
      ...entries.map(([, value]) => value),
      Date.now(),
      id,
    ]);
  },

  async updatePassword(id, passwordHash) {
    await query('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [passwordHash, Date.now(), id]);
  },

  async remove(id) {
    await query('DELETE FROM users WHERE id = ?', [id]);
  },
};
