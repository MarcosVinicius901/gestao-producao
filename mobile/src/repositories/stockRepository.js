import { getDb } from '../database/connection';
import { BaseRepository } from './BaseRepository';

class StockRepository extends BaseRepository {
  constructor() {
    super('stock_movements');
  }

  /** direction: 'all' | 'in' | 'out' */
  async history({ direction = 'all', itemId = null, limit = 200 } = {}) {
    const db = await getDb();
    const where = ['deleted = 0'];
    const params = [];
    if (direction === 'in') where.push('qty > 0');
    if (direction === 'out') where.push('qty < 0');
    if (itemId) {
      where.push('item_id = ?');
      params.push(itemId);
    }
    return db.getAllAsync(
      `SELECT sm.*, COALESCE(p.unit, r.unit) AS unit
       FROM stock_movements sm
       LEFT JOIN products p ON p.id = sm.item_id AND sm.item_type = 'product'
       LEFT JOIN raw_materials r ON r.id = sm.item_id AND sm.item_type = 'raw'
       WHERE ${where.map((w) => w.replace(/\b(deleted|qty|item_id)\b/g, 'sm.$1')).join(' AND ')}
       ORDER BY sm.moved_at DESC, sm.created_at DESC LIMIT ${Number(limit)}`,
      params,
    );
  }

  async balance(itemId) {
    const db = await getDb();
    const row = await db.getFirstAsync(
      'SELECT COALESCE(SUM(qty), 0) AS total FROM stock_movements WHERE item_id = ? AND deleted = 0',
      [itemId],
    );
    return row?.total ?? 0;
  }
}

export const stockRepository = new StockRepository();
