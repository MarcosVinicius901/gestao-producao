import { getDb } from '../database/connection';
import { BaseRepository } from './BaseRepository';
import { stockOf, likeParam } from './sql';

class RawMaterialRepository extends BaseRepository {
  constructor() {
    super('raw_materials');
  }

  async listWithStock({ search = '' } = {}) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT r.*, ${stockOf('r')} AS stock FROM raw_materials r
       WHERE r.deleted = 0 AND r.name LIKE ? ORDER BY r.name COLLATE NOCASE`,
      [likeParam(search)],
    );
  }

  async getWithStock(id) {
    const db = await getDb();
    return db.getFirstAsync(
      `SELECT r.*, ${stockOf('r')} AS stock, s.name AS supplier_name
       FROM raw_materials r LEFT JOIN suppliers s ON s.id = r.supplier_id AND s.deleted = 0
       WHERE r.id = ? AND r.deleted = 0`,
      [id],
    );
  }

  async lowStock() {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT * FROM (SELECT r.*, ${stockOf('r')} AS stock FROM raw_materials r WHERE r.deleted = 0)
       WHERE (min_stock > 0 AND stock <= min_stock) OR stock < 0 ORDER BY stock ASC`,
    );
  }
}

export const rawMaterialRepository = new RawMaterialRepository();
