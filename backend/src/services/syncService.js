import { syncRepository } from '../repositories/syncRepository.js';
import { SYNC_TABLE_NAMES } from '../models/syncModels.js';
import { LIMITS } from '../constants/strings.js';

let lastStamp = 0;
/** Carimbo crescente (ms) usado como cursor de sincronização. */
const nextStamp = () => {
  lastStamp = Math.max(Date.now(), lastStamp + 1);
  return lastStamp;
};

export const syncService = {
  async push(userId, changes) {
    const syncedAt = nextStamp();
    const accepted = {};
    for (const [table, rows] of Object.entries(changes)) {
      await syncRepository.upsertMany(userId, table, rows, syncedAt);
      accepted[table] = rows.map((row) => row.id);
    }
    return { accepted, server_time: syncedAt };
  },

  async pull(userId, since) {
    const changes = {};
    let maxStamp = since;
    let limitedCursor = null;

    for (const table of SYNC_TABLE_NAMES) {
      const rows = await syncRepository.findChanged(userId, table, since, LIMITS.pullPageSize);
      if (!rows.length) continue;
      changes[table] = rows;
      const last = rows[rows.length - 1].synced_at;
      maxStamp = Math.max(maxStamp, last);
      if (rows.length >= LIMITS.pullPageSize) {
        limitedCursor = limitedCursor === null ? last : Math.min(limitedCursor, last);
      }
    }

    // Se alguma tabela estourou o limite da página, o cursor não pode passar dela.
    const cursor = limitedCursor ?? maxStamp;
    return { changes, cursor, has_more: limitedCursor !== null };
  },
};
