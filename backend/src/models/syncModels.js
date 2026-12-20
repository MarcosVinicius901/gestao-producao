/**
 * Tabelas sincronizadas com o app (offline-first).
 * Cada tabela tem as colunas comuns (id, user_id, created_at, updated_at, deleted, synced_at)
 * mais as colunas listadas aqui. "kind": text | number | int.
 */
const text = (sql) => ({ sql, kind: 'text' });
const num = (sql) => ({ sql, kind: 'number' });
const int = (sql) => ({ sql, kind: 'int' });

export const SYNC_MODELS = {
  products: {
    name: text('VARCHAR(160) NOT NULL'),
    type: text('VARCHAR(40) NULL'),
    unit: text('VARCHAR(20) NOT NULL DEFAULT \'un\''),
    price: num('DECIMAL(14,2) NOT NULL DEFAULT 0'),
    cost: num('DECIMAL(14,2) NOT NULL DEFAULT 0'),
    min_stock: num('DECIMAL(14,3) NOT NULL DEFAULT 0'),
    photo: text('MEDIUMTEXT NULL'),
  },
  raw_materials: {
    name: text('VARCHAR(160) NOT NULL'),
    unit: text('VARCHAR(20) NOT NULL DEFAULT \'un\''),
    price: num('DECIMAL(14,2) NOT NULL DEFAULT 0'),
    min_stock: num('DECIMAL(14,3) NOT NULL DEFAULT 0'),
    supplier_id: text('CHAR(36) NULL'),
  },
  customers: {
    name: text('VARCHAR(160) NOT NULL'),
    phone: text('VARCHAR(30) NULL'),
    place: text('VARCHAR(160) NULL'),
    note: text('VARCHAR(500) NULL'),
  },
  suppliers: {
    name: text('VARCHAR(160) NOT NULL'),
    phone: text('VARCHAR(30) NULL'),
    sells: text('VARCHAR(255) NULL'),
    place: text('VARCHAR(160) NULL'),
    note: text('VARCHAR(500) NULL'),
  },
  sales: {
    number: int('INT NOT NULL DEFAULT 0'),
    customer_id: text('CHAR(36) NULL'),
    customer_name: text('VARCHAR(160) NULL'),
    payment_method: text('VARCHAR(20) NOT NULL DEFAULT \'dinheiro\''),
    total: num('DECIMAL(14,2) NOT NULL DEFAULT 0'),
    status: text('VARCHAR(20) NOT NULL DEFAULT \'realizada\''),
    sold_at: num('BIGINT NOT NULL DEFAULT 0'),
    due_date: num('BIGINT NULL'),
  },
  sale_items: {
    sale_id: text('CHAR(36) NOT NULL'),
    product_id: text('CHAR(36) NULL'),
    name: text('VARCHAR(160) NOT NULL'),
    unit: text('VARCHAR(20) NULL'),
    qty: num('DECIMAL(14,3) NOT NULL DEFAULT 0'),
    unit_price: num('DECIMAL(14,2) NOT NULL DEFAULT 0'),
  },
  stock_movements: {
    item_type: text('VARCHAR(10) NOT NULL'),
    item_id: text('CHAR(36) NOT NULL'),
    item_name: text('VARCHAR(160) NULL'),
    qty: num('DECIMAL(14,3) NOT NULL DEFAULT 0'),
    reason: text('VARCHAR(30) NOT NULL'),
    moved_at: num('BIGINT NOT NULL DEFAULT 0'),
    ref_id: text('CHAR(36) NULL'),
    note: text('VARCHAR(255) NULL'),
    unit_cost: num('DECIMAL(14,2) NULL'),
  },
  productions: {
    product_id: text('CHAR(36) NOT NULL'),
    product_name: text('VARCHAR(160) NULL'),
    qty: num('DECIMAL(14,3) NOT NULL DEFAULT 0'),
    produced_at: num('BIGINT NOT NULL DEFAULT 0'),
    total_cost: num('DECIMAL(14,2) NOT NULL DEFAULT 0'),
  },
  production_items: {
    production_id: text('CHAR(36) NOT NULL'),
    raw_material_id: text('CHAR(36) NOT NULL'),
    name: text('VARCHAR(160) NULL'),
    qty: num('DECIMAL(14,3) NOT NULL DEFAULT 0'),
    cost: num('DECIMAL(14,2) NOT NULL DEFAULT 0'),
  },
  transactions: {
    type: text('VARCHAR(10) NOT NULL'),
    amount: num('DECIMAL(14,2) NOT NULL DEFAULT 0'),
    category: text('VARCHAR(40) NULL'),
    description: text('VARCHAR(255) NULL'),
    date: num('BIGINT NOT NULL DEFAULT 0'),
    payment_method: text('VARCHAR(20) NULL'),
    status: text('VARCHAR(20) NOT NULL DEFAULT \'pago\''),
    due_date: num('BIGINT NULL'),
    paid_at: num('BIGINT NULL'),
    sale_id: text('CHAR(36) NULL'),
    customer_id: text('CHAR(36) NULL'),
    counterpart: text('VARCHAR(160) NULL'),
  },
};

export const SYNC_TABLE_NAMES = Object.keys(SYNC_MODELS);

export const buildCreateTableSql = (table) => {
  const columns = Object.entries(SYNC_MODELS[table])
    .map(([name, def]) => `  \`${name}\` ${def.sql}`)
    .join(',\n');
  return `CREATE TABLE IF NOT EXISTS \`${table}\` (
  \`id\` CHAR(36) NOT NULL,
  \`user_id\` CHAR(36) NOT NULL,
${columns},
  \`created_at\` BIGINT NOT NULL DEFAULT 0,
  \`updated_at\` BIGINT NOT NULL DEFAULT 0,
  \`deleted\` TINYINT NOT NULL DEFAULT 0,
  \`synced_at\` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (\`user_id\`, \`id\`),
  KEY \`idx_${table}_sync\` (\`user_id\`, \`synced_at\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;
};
