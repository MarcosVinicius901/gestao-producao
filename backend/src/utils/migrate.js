import { fileURLToPath } from 'node:url';
import { ensureDatabase, getPool } from '../config/database.js';
import { USERS_TABLE_SQL, PASSWORD_RESETS_TABLE_SQL } from '../models/userModel.js';
import { SYNC_TABLE_NAMES, buildCreateTableSql } from '../models/syncModels.js';

export const migrate = async () => {
  await ensureDatabase();
  const pool = getPool();
  await pool.query(USERS_TABLE_SQL);
  await pool.query(`CREATE TABLE IF NOT EXISTS company_state (
  user_id CHAR(36) PRIMARY KEY,
  revision BIGINT UNSIGNED NOT NULL,
  payload JSON NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  await pool.query(PASSWORD_RESETS_TABLE_SQL);
  for (const table of SYNC_TABLE_NAMES) {
    await pool.query(buildCreateTableSql(table));
  }
};

// Executado direto: npm run migrate
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  migrate()
    .then(() => {
      console.log('Banco de dados pronto.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Erro ao preparar o banco:', error.message);
      process.exit(1);
    });
}
