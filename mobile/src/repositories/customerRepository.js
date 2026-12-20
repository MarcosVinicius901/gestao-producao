import { getDb } from '../database/connection';
import { BaseRepository } from './BaseRepository';
import { likeParam } from './sql';

class CustomerRepository extends BaseRepository {
  constructor() {
    super('customers');
  }

  async listWithDebt({ search = '' } = {}) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT c.*, COALESCE((SELECT SUM(t.amount) FROM transactions t
          WHERE t.customer_id = c.id AND t.deleted = 0 AND t.type = 'entrada' AND t.status = 'pendente'), 0) AS owed
       FROM customers c WHERE c.deleted = 0 AND c.name LIKE ? ORDER BY c.name COLLATE NOCASE`,
      [likeParam(search)],
    );
  }

  async getSummary(id) {
    const db = await getDb();
    const customer = await db.getFirstAsync('SELECT * FROM customers WHERE id = ? AND deleted = 0', [id]);
    if (!customer) return null;
    const bought = await db.getFirstAsync(
      "SELECT COALESCE(SUM(total), 0) AS total FROM sales WHERE customer_id = ? AND deleted = 0 AND status = 'realizada'",
      [id],
    );
    const owed = await db.getFirstAsync(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE customer_id = ? AND deleted = 0 AND type = 'entrada' AND status = 'pendente'",
      [id],
    );
    const sales = await db.getAllAsync(
      `SELECT s.*, (SELECT t.status FROM transactions t WHERE t.sale_id = s.id AND t.deleted = 0 LIMIT 1) AS pay_status
       FROM sales s WHERE s.customer_id = ? AND s.deleted = 0 AND s.status = 'realizada'
       ORDER BY s.sold_at DESC LIMIT 5`,
      [id],
    );
    return { customer, bought: bought.total, owed: owed.total, sales };
  }
}

export const customerRepository = new CustomerRepository();
