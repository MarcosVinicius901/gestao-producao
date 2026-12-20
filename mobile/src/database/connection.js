import * as SQLite from 'expo-sqlite';
import { DATABASE } from '../config/database';
import { migrations } from './migrations';
import { SYNC_TABLE_NAMES } from './schemas/tables';

let dbPromise = null;
let queue = Promise.resolve();

const runMigrations = async (db) => {
  const row = await db.getFirstAsync('PRAGMA user_version');
  let current = row?.user_version ?? 0;
  for (const migration of migrations) {
    if (migration.version > current) {
      await db.withTransactionAsync(async () => {
        await migration.up(db);
      });
      await db.execAsync(`PRAGMA user_version = ${migration.version}`);
      current = migration.version;
    }
  }
};

const openDatabase = async () => {
  const db = await SQLite.openDatabaseAsync(DATABASE.name);
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await runMigrations(db);
  return db;
};

/** Retorna a conexão única com o banco, abrindo e migrando na primeira vez. */
export const getDb = () => {
  if (!dbPromise) dbPromise = openDatabase();
  return dbPromise;
};

/**
 * Executa várias gravações como uma só operação (tudo ou nada).
 * As transações entram numa fila, uma de cada vez, para não se misturarem.
 */
export const transaction = (work) => {
  const run = queue.then(async () => {
    const db = await getDb();
    let result;
    await db.withTransactionAsync(async () => {
      result = await work(db);
    });
    return result;
  });
  queue = run.catch(() => {});
  return run;
};

/** Apaga todos os dados do usuário no aparelho (usado ao sair da conta). */
export const wipeLocalData = () =>
  transaction(async (db) => {
    for (const table of SYNC_TABLE_NAMES) await db.runAsync(`DELETE FROM ${table}`);
    await db.runAsync("DELETE FROM settings WHERE key IN ('sync_cursor', 'profile', 'profile_dirty', 'last_sync')");
  });
