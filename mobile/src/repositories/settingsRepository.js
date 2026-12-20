import { getDb } from '../database/connection';

const cache = new Map();

export const settingsRepository = {
  async get(key, fallback = null) {
    if (cache.has(key)) return cache.get(key);
    const db = await getDb();
    const row = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?', [key]);
    let value = fallback;
    if (row && row.value !== null) {
      try {
        value = JSON.parse(row.value);
      } catch {
        value = row.value;
      }
    }
    cache.set(key, value);
    return value;
  },

  async set(key, value) {
    const db = await getDb();
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, JSON.stringify(value)]);
    cache.set(key, value);
  },

  async remove(key) {
    const db = await getDb();
    await db.runAsync('DELETE FROM settings WHERE key = ?', [key]);
    cache.delete(key);
  },

  clearCache() {
    cache.clear();
  },
};
