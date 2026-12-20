import { getDb } from '../database/connection';
import { BaseRepository } from './BaseRepository';

class SaleRepository extends BaseRepository {
  constructor() {
    super('sales');
  }

  async nextNumber() {
    const db = await getDb();
    const row = await db.getFirstAsync('SELECT COALESCE(MAX(number), 0) + 1 AS n FROM sales');
    return row.n;
  }

  /** range: 'today' | 'week' | 'month' | 'all' -> { from, to } já calculado pelo chamador */
  async listBetween(from, to) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT s.*, (SELECT t.status FROM transactions t WHERE t.sale_id = s.id AND t.deleted = 0 LIMIT 1) AS pay_status
       FROM sales s WHERE s.deleted = 0 AND s.sold_at BETWEEN ? AND ? ORDER BY s.sold_at DESC`,
      [from, to],
    );
  }

  async getWithItems(id) {
    const db = await getDb();
    const sale = await db.getFirstAsync(
      `SELECT s.*, (SELECT t.status FROM transactions t WHERE t.sale_id = s.id AND t.deleted = 0 LIMIT 1) AS pay_status
       FROM sales s WHERE s.id = ? AND s.deleted = 0`,
      [id],
    );
    if (!sale) return null;
    const items = await db.getAllAsync(
      'SELECT * FROM sale_items WHERE sale_id = ? AND deleted = 0 ORDER BY created_at ASC',
      [id],
    );
    return { ...sale, items };
  }
}

export const saleRepository = new SaleRepository();
export const saleItemRepository = new BaseRepository('sale_items');
