import { getDb } from '../database/connection';
import { BaseRepository } from './BaseRepository';
import { likeParam } from './sql';

class SupplierRepository extends BaseRepository {
  constructor() {
    super('suppliers');
  }

  async search(search = '') {
    const db = await getDb();
    return db.getAllAsync(
      'SELECT * FROM suppliers WHERE deleted = 0 AND name LIKE ? ORDER BY name COLLATE NOCASE',
      [likeParam(search)],
    );
  }

  async getSummary(id) {
    const db = await getDb();
    const supplier = await db.getFirstAsync('SELECT * FROM suppliers WHERE id = ? AND deleted = 0', [id]);
    if (!supplier) return null;
    const items = await db.getAllAsync(
      'SELECT id, name, unit, price FROM raw_materials WHERE supplier_id = ? AND deleted = 0 ORDER BY name COLLATE NOCASE',
      [id],
    );
    const purchases = await db.getAllAsync(
      `SELECT sm.*, r.unit AS unit FROM stock_movements sm
       JOIN raw_materials r ON r.id = sm.item_id
       WHERE r.supplier_id = ? AND sm.deleted = 0 AND sm.reason = 'comprei' AND sm.qty > 0
       ORDER BY sm.moved_at DESC LIMIT 5`,
      [id],
    );
    return { supplier, items, purchases };
  }
}

export const supplierRepository = new SupplierRepository();
