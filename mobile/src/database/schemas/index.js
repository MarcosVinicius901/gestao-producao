import { SYNC_TABLE_NAMES, buildCreateTableSql } from './tables';

export * from './tables';

export const SETTINGS_TABLE_SQL = `CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT
);`;

/** Todas as instruções de criação, na ordem. */
export const allCreateStatements = () => [
  SETTINGS_TABLE_SQL,
  ...SYNC_TABLE_NAMES.map(buildCreateTableSql),
];
