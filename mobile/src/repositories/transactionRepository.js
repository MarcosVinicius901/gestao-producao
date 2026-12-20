import { getDb } from '../database/connection';
import { BaseRepository } from './BaseRepository';

const CASH_DATE = 'COALESCE(t.paid_at, t.date)';

class TransactionRepository extends BaseRepository {
  constructor() {
    super('transactions');
  }

  /** Lançamentos do período: pagos pela data do pagamento; pendentes pela data do lançamento. */
  async listBetween(from, to, type = '') {
    const db = await getDb();
    const params = [from, to];
    let typeSql = '';
    if (type) {
      typeSql = 'AND t.type = ?';
      params.push(type);
    }
    return db.getAllAsync(
      `SELECT t.* FROM transactions t
       WHERE t.deleted = 0 AND ${CASH_DATE} BETWEEN ? AND ? ${typeSql}
       ORDER BY ${CASH_DATE} DESC, t.created_at DESC`,
      params,
    );
  }

  /** Entradas e saídas já pagas (dinheiro de verdade). */
  async cashTotals(from, to) {
    const db = await getDb();
    const rows = await db.getAllAsync(
      `SELECT t.type, COALESCE(SUM(t.amount), 0) AS total FROM transactions t
       WHERE t.deleted = 0 AND t.status = 'pago' AND ${CASH_DATE} BETWEEN ? AND ? GROUP BY t.type`,
      [from, to],
    );
    const result = { entrada: 0, gasto: 0 };
    rows.forEach((r) => {
      result[r.type] = r.total;
    });
    return result;
  }

  /** type: 'entrada' (a receber) | 'gasto' (a pagar) */
  async pending(type) {
    const db = await getDb();
    return db.getAllAsync(
      `SELECT * FROM transactions WHERE deleted = 0 AND type = ? AND status = 'pendente'
       ORDER BY COALESCE(due_date, date) ASC`,
      [type],
    );
  }

  async pendingTotal(type) {
    const db = await getDb();
    const row = await db.getFirstAsync(
      "SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS n FROM transactions WHERE deleted = 0 AND type = ? AND status = 'pendente'",
      [type],
    );
    return row;
  }

  async findBySale(saleId) {
    const db = await getDb();
    return db.getFirstAsync('SELECT * FROM transactions WHERE sale_id = ? AND deleted = 0', [saleId]);
  }
}

export const transactionRepository = new TransactionRepository();
