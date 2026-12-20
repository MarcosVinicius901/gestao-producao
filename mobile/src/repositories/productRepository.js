import { getDb } from '../database/connection';
import { BaseRepository } from './BaseRepository';
import { stockOf, likeParam } from './sql';

class ProductRepository extends BaseRepository {
  constructor() {
    super('products');
  }

  async listWithStock({ search = '', type = '' } = {}) {
    const db = await getDb();
    const params = [likeParam(search)];
    let typeSql = '';
    if (type) {
      typeSql = 'AND p.type = ?';
      params.push(type);
    }
    return db.getAllAsync(
      `SELECT p.*, ${stockOf('p')} AS stock FROM products p
       WHERE p.deleted = 0 AND p.name LIKE ? ${typeSql} ORDER BY p.name COLLATE NOCASE`,
      params,
    );
  }

  async getWithStock(id) {
    const db = await getDb();
    return db.getFirstAsync(
      `SELECT p.*, ${stockOf('p')} AS stock FROM products p WHERE p.id = ? AND p.deleted = 0`,
      [id],
    );
  }

  async lowStock() {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT * FROM (SELECT p.*, ${stockOf('p')} AS stock FROM products p WHERE p.deleted = 0)
       WHERE (min_stock > 0 AND stock <= min_stock) OR stock < 0 ORDER BY stock ASC`,
    );
  }

  async types() {
    const db = await getDb();
    const rows = await db.getAllAsync("SELECT DISTINCT type FROM products WHERE deleted = 0 AND type IS NOT NULL AND type <> ''");
    return rows.map((r) => r.type);
  }
}

export const productRepository = new ProductRepository();
