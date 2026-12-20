/**
 * Tabelas do SQLite local (espelham o MySQL do servidor).
 * Colunas comuns: id, created_at, updated_at, deleted e dirty (1 = falta enviar ao servidor).
 */
export const SYNC_TABLES = {
  products: {
    name: 'TEXT NOT NULL',
    type: 'TEXT',
    unit: "TEXT NOT NULL DEFAULT 'un'",
    price: 'REAL NOT NULL DEFAULT 0',
    cost: 'REAL NOT NULL DEFAULT 0',
    min_stock: 'REAL NOT NULL DEFAULT 0',
    photo: 'TEXT',
  },
  raw_materials: {
    name: 'TEXT NOT NULL',
    unit: "TEXT NOT NULL DEFAULT 'un'",
    price: 'REAL NOT NULL DEFAULT 0',
    min_stock: 'REAL NOT NULL DEFAULT 0',
    supplier_id: 'TEXT',
  },
  customers: {
    name: 'TEXT NOT NULL',
    phone: 'TEXT',
    place: 'TEXT',
    note: 'TEXT',
  },
  suppliers: {
    name: 'TEXT NOT NULL',
    phone: 'TEXT',
    sells: 'TEXT',
    place: 'TEXT',
    note: 'TEXT',
  },
  sales: {
    number: 'INTEGER NOT NULL DEFAULT 0',
    customer_id: 'TEXT',
    customer_name: 'TEXT',
    payment_method: "TEXT NOT NULL DEFAULT 'dinheiro'",
    total: 'REAL NOT NULL DEFAULT 0',
    status: "TEXT NOT NULL DEFAULT 'realizada'",
    sold_at: 'INTEGER NOT NULL DEFAULT 0',
    due_date: 'INTEGER',
  },
  sale_items: {
    sale_id: 'TEXT NOT NULL',
    product_id: 'TEXT',
    name: 'TEXT NOT NULL',
    unit: 'TEXT',
    qty: 'REAL NOT NULL DEFAULT 0',
    unit_price: 'REAL NOT NULL DEFAULT 0',
  },
  stock_movements: {
    item_type: 'TEXT NOT NULL',
    item_id: 'TEXT NOT NULL',
    item_name: 'TEXT',
    qty: 'REAL NOT NULL DEFAULT 0',
    reason: 'TEXT NOT NULL',
    moved_at: 'INTEGER NOT NULL DEFAULT 0',
    ref_id: 'TEXT',
    note: 'TEXT',
    unit_cost: 'REAL',
  },
  productions: {
    product_id: 'TEXT NOT NULL',
    product_name: 'TEXT',
    qty: 'REAL NOT NULL DEFAULT 0',
    produced_at: 'INTEGER NOT NULL DEFAULT 0',
    total_cost: 'REAL NOT NULL DEFAULT 0',
  },
  production_items: {
    production_id: 'TEXT NOT NULL',
    raw_material_id: 'TEXT NOT NULL',
    name: 'TEXT',
    qty: 'REAL NOT NULL DEFAULT 0',
    cost: 'REAL NOT NULL DEFAULT 0',
  },
  transactions: {
    type: 'TEXT NOT NULL',
    amount: 'REAL NOT NULL DEFAULT 0',
    category: 'TEXT',
    description: 'TEXT',
    date: 'INTEGER NOT NULL DEFAULT 0',
    payment_method: 'TEXT',
    status: "TEXT NOT NULL DEFAULT 'pago'",
    due_date: 'INTEGER',
    paid_at: 'INTEGER',
    sale_id: 'TEXT',
    customer_id: 'TEXT',
    counterpart: 'TEXT',
  },
};

export const SYNC_TABLE_NAMES = Object.keys(SYNC_TABLES);

export const dataColumns = (table) => Object.keys(SYNC_TABLES[table]);

export const buildCreateTableSql = (table) => {
  const columns = Object.entries(SYNC_TABLES[table]).map(([name, def]) => `${name} ${def}`);
  return `CREATE TABLE IF NOT EXISTS ${table} (
    id TEXT PRIMARY KEY NOT NULL,
    ${columns.join(',\n    ')},
    created_at INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL DEFAULT 0,
    deleted INTEGER NOT NULL DEFAULT 0,
    dirty INTEGER NOT NULL DEFAULT 1
  );`;
};
