import { getDb } from '../database/connection';
import { stockOf } from './sql';

const CASH_DATE = 'COALESCE(t.paid_at, t.date)';

export const reportRepository = {
  async salesSummary(from, to) {
    const db = await getDb();
    return db.getFirstAsync(
      `SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS orders FROM sales
       WHERE deleted = 0 AND status = 'realizada' AND sold_at BETWEEN ? AND ?`,
      [from, to],
    );
  },

  /** Entradas e gastos lançados no período (base do lucro). */
  async movementTotals(from, to) {
    const db = await getDb();
    const rows = await db.getAllAsync(
      `SELECT type, COALESCE(SUM(amount), 0) AS total FROM transactions
       WHERE deleted = 0 AND date BETWEEN ? AND ? GROUP BY type`,
      [from, to],
    );
    const result = { entrada: 0, gasto: 0 };
    rows.forEach((r) => {
      result[r.type] = r.total;
    });
    return result;
  },

  async salesRows(from, to) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT sold_at, total FROM sales WHERE deleted = 0 AND status = 'realizada' AND sold_at BETWEEN ? AND ?`,
      [from, to],
    );
  },

  async topProducts(from, to, limit = 5) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT si.name AS name, MAX(si.unit) AS unit, SUM(si.qty) AS qty, SUM(si.qty * si.unit_price) AS amount
       FROM sale_items si JOIN sales s ON s.id = si.sale_id
       WHERE si.deleted = 0 AND s.deleted = 0 AND s.status = 'realizada' AND s.sold_at BETWEEN ? AND ?
       GROUP BY COALESCE(si.product_id, si.name), si.name ORDER BY amount DESC LIMIT ?`,
      [from, to, limit],
    );
  },

  async paymentMix(from, to) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT payment_method AS method, COALESCE(SUM(total), 0) AS total FROM sales
       WHERE deleted = 0 AND status = 'realizada' AND sold_at BETWEEN ? AND ? GROUP BY payment_method`,
      [from, to],
    );
  },

  async productionSummary(from, to) {
    const db = await getDb();
    return db.getFirstAsync(
      `SELECT COUNT(*) AS runs, COALESCE(SUM(total_cost), 0) AS cost FROM productions
       WHERE deleted = 0 AND produced_at BETWEEN ? AND ?`,
      [from, to],
    );
  },

  async producedByProduct(from, to) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT pr.product_name AS name, MAX(p.unit) AS unit, SUM(pr.qty) AS qty
       FROM productions pr LEFT JOIN products p ON p.id = pr.product_id
       WHERE pr.deleted = 0 AND pr.produced_at BETWEEN ? AND ?
       GROUP BY pr.product_id, pr.product_name ORDER BY qty DESC`,
      [from, to],
    );
  },

  async mostUsedMaterials(from, to, limit = 5) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT pi.name AS name, MAX(r.unit) AS unit, SUM(pi.qty) AS qty
       FROM production_items pi
       JOIN productions pr ON pr.id = pi.production_id
       LEFT JOIN raw_materials r ON r.id = pi.raw_material_id
       WHERE pi.deleted = 0 AND pr.deleted = 0 AND pr.produced_at BETWEEN ? AND ?
       GROUP BY pi.raw_material_id, pi.name ORDER BY qty DESC LIMIT ?`,
      [from, to, limit],
    );
  },

  async expensesByCategory(from, to) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT COALESCE(t.category, 'Outros') AS category, SUM(t.amount) AS total FROM transactions t
       WHERE t.deleted = 0 AND t.type = 'gasto' AND t.status = 'pago' AND ${CASH_DATE} BETWEEN ? AND ?
       GROUP BY COALESCE(t.category, 'Outros') ORDER BY total DESC`,
      [from, to],
    );
  },

  async stockValue() {
    const db = await getDb();
    const products = await db.getFirstAsync(
      `SELECT COALESCE(SUM(CASE WHEN stock > 0 THEN stock * cost ELSE 0 END), 0) AS total
       FROM (SELECT p.cost AS cost, ${stockOf('p')} AS stock FROM products p WHERE p.deleted = 0)`,
    );
    const raws = await db.getFirstAsync(
      `SELECT COALESCE(SUM(CASE WHEN stock > 0 THEN stock * price ELSE 0 END), 0) AS total
       FROM (SELECT r.price AS price, ${stockOf('r')} AS stock FROM raw_materials r WHERE r.deleted = 0)`,
    );
    return { products: products.total, raws: raws.total, total: products.total + raws.total };
  },

  async stockLines() {
    const db = await getDb();
    const products = await db.getAllAsync(
      `SELECT * FROM (SELECT 'Produto' AS kind, p.name AS name, p.unit AS unit, p.cost AS unit_value,
         p.min_stock AS min_stock, ${stockOf('p')} AS stock FROM products p WHERE p.deleted = 0) ORDER BY name COLLATE NOCASE`,
    );
    const raws = await db.getAllAsync(
      `SELECT * FROM (SELECT 'Matéria-prima' AS kind, r.name AS name, r.unit AS unit, r.price AS unit_value,
         r.min_stock AS min_stock, ${stockOf('r')} AS stock FROM raw_materials r WHERE r.deleted = 0) ORDER BY name COLLATE NOCASE`,
    );
    return [...products, ...raws];
  },
};
