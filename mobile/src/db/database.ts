import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('gestao-producao.db');

export function initializeDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS records (
      entity TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      server_version INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (entity, entity_id)
    );
    CREATE INDEX IF NOT EXISTS idx_records_entity ON records(entity);
    CREATE INDEX IF NOT EXISTS idx_records_sync ON records(sync_status);
    CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);
}

export type Entity = 'product' | 'sale' | 'production' | 'stock_movement' | 'customer' | 'supplier' | 'financial_entry';
export type LocalRecord<T = any> = { entity: Entity; entity_id: string; data: T; updated_at: string; deleted_at?: string | null; sync_status: string; server_version: number };

export function saveRecord(entity: Entity, entityId: string, data: any) {
  const now = new Date().toISOString();
  db.runSync(
    `INSERT INTO records(entity,entity_id,data_json,updated_at,deleted_at,sync_status)
     VALUES(?,?,?,?,NULL,'pending')
     ON CONFLICT(entity,entity_id) DO UPDATE SET data_json=excluded.data_json,updated_at=excluded.updated_at,deleted_at=NULL,sync_status='pending'`,
    [entity, entityId, JSON.stringify(data), now]
  );
}

export function listRecords<T = any>(entity: Entity): LocalRecord<T>[] {
  return db.getAllSync<any>(`SELECT * FROM records WHERE entity=? AND deleted_at IS NULL ORDER BY updated_at DESC`, [entity])
    .map(r => ({ ...r, data: JSON.parse(r.data_json) }));
}

export function getRecord<T = any>(entity: Entity, entityId: string): LocalRecord<T> | null {
  const r = db.getFirstSync<any>(`SELECT * FROM records WHERE entity=? AND entity_id=? AND deleted_at IS NULL`, [entity, entityId]);
  return r ? { ...r, data: JSON.parse(r.data_json) } : null;
}

export function softDeleteRecord(entity: Entity, entityId: string) {
  const now = new Date().toISOString();
  db.runSync(`UPDATE records SET deleted_at=?,updated_at=?,sync_status='pending' WHERE entity=? AND entity_id=?`, [now, now, entity, entityId]);
}

export function pendingRecords() {
  return db.getAllSync<any>(`SELECT entity,entity_id,data_json,updated_at,deleted_at,server_version FROM records WHERE sync_status='pending'`)
    .map(r => ({ ...r, data: JSON.parse(r.data_json) }));
}

export function markSynced(entity: string, entityId: string, version: number) {
  db.runSync(`UPDATE records SET sync_status='synced',server_version=? WHERE entity=? AND entity_id=?`, [version, entity, entityId]);
}

export function upsertFromServer(r: any) {
  db.runSync(`INSERT INTO records(entity,entity_id,data_json,updated_at,deleted_at,sync_status,server_version)
    VALUES(?,?,?,?,?,'synced',?) ON CONFLICT(entity,entity_id) DO UPDATE SET
    data_json=excluded.data_json,updated_at=excluded.updated_at,deleted_at=excluded.deleted_at,sync_status='synced',server_version=excluded.server_version`,
    [r.entity, r.entity_id, JSON.stringify(r.data ?? {}), r.updated_at, r.deleted_at ?? null, r.version ?? 1]);
}
