import * as Network from 'expo-network';
import { pendingRecords, markSynced, upsertFromServer, db } from '../db/database';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3333/api';

export async function synchronize(token: string) {
  const state = await Network.getNetworkStateAsync();
  if (state.isConnected === false || state.isInternetReachable === false) return { status: 'offline', pushed: 0, pulled: 0 };
  const pending = pendingRecords();
  const cursor = db.getFirstSync<any>(`SELECT value FROM app_meta WHERE key='sync_cursor'`)?.value ?? '1970-01-01T00:00:00.000Z';
  const response = await fetch(`${API_URL}/sync`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ changes: pending, cursor })
  });
  if (!response.ok) throw new Error(`Falha na sincronização (${response.status})`);
  const result = await response.json();
  for (const item of result.accepted ?? []) markSynced(item.entity, item.entity_id, item.version);
  for (const item of result.records ?? []) upsertFromServer(item);
  if (result.cursor) db.runSync(`INSERT INTO app_meta(key,value) VALUES('sync_cursor',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value`, [result.cursor]);
  return { status: 'synced', pushed: (result.accepted ?? []).length, pulled: (result.records ?? []).length };
}

export { API_URL };
