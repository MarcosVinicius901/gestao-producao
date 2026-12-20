import NetInfo from '@react-native-community/netinfo';
import { api, tokenStorage } from '../services/api';
import { profileService } from '../services/profileService';
import { settingsRepository } from '../repositories/settingsRepository';
import { BaseRepository } from '../repositories/BaseRepository';
import { SYNC_TABLE_NAMES } from '../database/schemas/tables';
import { transaction } from '../database/connection';
import { APP } from '../config/app';
import { emitDataChanged } from './events';
import { isNetworkError } from '../utils/errors';

const repos = Object.fromEntries(SYNC_TABLE_NAMES.map((table) => [table, new BaseRepository(table)]));

let running = false;

export const isOnline = async () => {
  const state = await NetInfo.fetch();
  return Boolean(state.isConnected) && state.isInternetReachable !== false;
};

/** Quantas alterações ainda não foram enviadas ao servidor. */
export const countPending = async () => {
  const counts = await Promise.all(SYNC_TABLE_NAMES.map((t) => repos[t].countDirty()));
  const profileDirty = await settingsRepository.get('profile_dirty', false);
  return counts.reduce((a, b) => a + b, 0) + (profileDirty ? 1 : 0);
};

const pushAll = async () => {
  await profileService.pushIfDirty();
  for (const table of SYNC_TABLE_NAMES) {
    const repo = repos[table];
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const rows = await repo.dirtyRows(APP.pushBatchSize);
      if (!rows.length) break;
      const payload = rows.map(({ dirty, ...row }) => row);
      await api.post('/sync/push', { changes: { [table]: payload } });
      await transaction(async (db) => {
        for (const row of rows) await repo.markClean(row.id, row.updated_at, db);
      });
    }
  }
};

const pullAll = async () => {
  let cursor = await settingsRepository.get('sync_cursor', 0);
  let changed = false;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const { data } = await api.get('/sync/pull', { params: { since: cursor } });
    await transaction(async (db) => {
      for (const [table, rows] of Object.entries(data.changes || {})) {
        const repo = repos[table];
        if (!repo) continue;
        for (const row of rows) {
          if (await repo.applyRemote(row, db)) changed = true;
        }
      }
    });
    if (data.cursor > cursor) {
      cursor = data.cursor;
      await settingsRepository.set('sync_cursor', cursor);
    }
    if (!data.has_more) break;
  }
  return changed;
};

/**
 * Envia o que foi feito no celular e baixa o que mudou no servidor.
 * Retorna { status: 'ok' | 'offline' | 'busy' | 'skipped' | 'error', changed }.
 */
export const syncNow = async () => {
  if (running) return { status: 'busy' };
  if (!tokenStorage.current()) return { status: 'skipped' };
  if (!(await isOnline())) return { status: 'offline' };
  running = true;
  try {
    await pushAll();
    const changed = await pullAll();
    await settingsRepository.set('last_sync', Date.now());
    if (changed) emitDataChanged();
    return { status: 'ok', changed };
  } catch (error) {
    return { status: isNetworkError(error) ? 'offline' : 'error', error };
  } finally {
    running = false;
  }
};
