import { getDb } from '../database/connection';
import { BaseRepository } from './BaseRepository';

class ProductionRepository extends BaseRepository {
  constructor() {
    super('productions');
  }

  async listBetween(from, to, limit = 30) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT pr.*, p.unit AS unit FROM productions pr
       LEFT JOIN products p ON p.id = pr.product_id
       WHERE pr.deleted = 0 AND pr.produced_at BETWEEN ? AND ? ORDER BY pr.produced_at DESC, pr.created_at DESC LIMIT ?`,
      [from, to, limit],
    );
  }

  async countBetween(from, to) {
    const db = await getDb();
    const row = await db.getFirstAsync(
      'SELECT COUNT(*) AS n FROM productions WHERE deleted = 0 AND produced_at BETWEEN ? AND ?',
      [from, to],
    );
    return row.n;
  }

  async getWithItems(id) {
    const db = await getDb();
    const production = await db.getFirstAsync(
      `SELECT pr.*, p.unit AS unit FROM productions pr LEFT JOIN products p ON p.id = pr.product_id
       WHERE pr.id = ? AND pr.deleted = 0`,
      [id],
    );
    if (!production) return null;
    const items = await db.getAllAsync(
      `SELECT pi.*, r.unit AS unit FROM production_items pi LEFT JOIN raw_materials r ON r.id = pi.raw_material_id
       WHERE pi.production_id = ? AND pi.deleted = 0`,
      [id],
    );
    return { ...production, items };
  }
}

export const productionRepository = new ProductionRepository();
export const productionItemRepository = new BaseRepository('production_items');
