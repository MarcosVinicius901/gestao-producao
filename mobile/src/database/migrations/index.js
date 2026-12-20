import { allCreateStatements } from '../schemas';
import { SYNC_TABLE_NAMES } from '../schemas/tables';

/**
 * Lista de migrações. Para mudar o banco no futuro, adicione uma nova
 * versão ao final (nunca altere uma já publicada).
 */
export const migrations = [
  {
    version: 1,
    up: async (db) => {
      for (const sql of allCreateStatements()) await db.execAsync(sql);
      const indexes = [
        'CREATE INDEX IF NOT EXISTS idx_stock_item ON stock_movements (item_id, deleted)',
        'CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items (sale_id)',
        'CREATE INDEX IF NOT EXISTS idx_sales_date ON sales (sold_at)',
        'CREATE INDEX IF NOT EXISTS idx_tx_date ON transactions (date)',
        'CREATE INDEX IF NOT EXISTS idx_tx_status ON transactions (type, status)',
        ...SYNC_TABLE_NAMES.map((t) => `CREATE INDEX IF NOT EXISTS idx_${t}_dirty ON ${t} (dirty)`),
      ];
      for (const sql of indexes) await db.execAsync(sql);
    },
  },
];
