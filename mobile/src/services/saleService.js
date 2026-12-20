import { saleRepository, saleItemRepository } from '../repositories/saleRepository';
import { stockRepository } from '../repositories/stockRepository';
import { transactionRepository } from '../repositories/transactionRepository';
import { unitOfWork } from '../repositories/unitOfWork';
import { now } from '../utils/id';
import { round2, startOfDay, endOfDay, addDays, receiptNumber } from '../utils/format';

export const SALE_FILTERS = [
  { key: 'hoje', label: 'Hoje' },
  { key: 'semana', label: 'Semana' },
  { key: 'mes', label: 'Mês' },
  { key: 'todas', label: 'Todas' },
];

const rangeFor = (key) => {
  const today = Date.now();
  if (key === 'hoje') return { from: startOfDay(today), to: endOfDay(today) };
  if (key === 'semana') return { from: startOfDay(addDays(today, -6)), to: endOfDay(today) };
  if (key === 'mes') {
    const d = new Date(today);
    return { from: new Date(d.getFullYear(), d.getMonth(), 1).getTime(), to: endOfDay(today) };
  }
  return { from: 0, to: endOfDay(today) };
};

export const saleService = {
  async list(filterKey = 'hoje') {
    const { from, to } = rangeFor(filterKey);
    const sales = await saleRepository.listBetween(from, to);
    const valid = sales.filter((s) => s.status === 'realizada');
    return { sales, total: round2(valid.reduce((sum, s) => sum + s.total, 0)), count: valid.length };
  },

  get: (id) => saleRepository.getWithItems(id),

  /**
   * customer: { id, name } ou null (venda avulsa)
   * items: [{ product, qty, unitPrice }]
   */
  async create({ customer, items, paymentMethod, dueDate }) {
    if (!items.length) throw new Error('Adicione pelo menos um produto à venda.');
    const total = round2(items.reduce((sum, it) => sum + it.qty * it.unitPrice, 0));
    const soldAt = now();
    const fiado = paymentMethod === 'fiado';
    const customerName = customer?.name || 'Cliente sem cadastro';

    return unitOfWork(async (db) => {
      const row = await db.getFirstAsync('SELECT COALESCE(MAX(number), 0) + 1 AS n FROM sales');
      const sale = await saleRepository.insert(
        {
          number: row.n, customer_id: customer?.id || null, customer_name: customerName, payment_method: paymentMethod,
          total, status: 'realizada', sold_at: soldAt, due_date: fiado ? dueDate : null,
        },
        db,
      );
      for (const { product, qty, unitPrice } of items) {
        await saleItemRepository.insert(
          { sale_id: sale.id, product_id: product.id, name: product.name, unit: product.unit, qty, unit_price: round2(unitPrice) },
          db,
        );
        await stockRepository.insert(
          { item_type: 'product', item_id: product.id, item_name: product.name, qty: -qty, reason: 'vendi', moved_at: soldAt, ref_id: sale.id },
          db,
        );
      }
      await transactionRepository.insert(
        {
          type: 'entrada', amount: total, category: 'Venda', description: `Venda nº ${receiptNumber(row.n)}`,
          date: soldAt, payment_method: paymentMethod, status: fiado ? 'pendente' : 'pago',
          due_date: fiado ? dueDate : null, paid_at: fiado ? null : soldAt,
          sale_id: sale.id, customer_id: customer?.id || null, counterpart: customerName,
        },
        db,
      );
      return sale;
    });
  },

  /** Cancela a venda: os produtos voltam para o estoque e o lançamento some do dinheiro. */
  async cancel(saleId) {
    return unitOfWork(async (db) => {
      const sale = await db.getFirstAsync("SELECT * FROM sales WHERE id = ? AND deleted = 0 AND status = 'realizada'", [saleId]);
      if (!sale) return;
      const items = await db.getAllAsync('SELECT * FROM sale_items WHERE sale_id = ? AND deleted = 0', [saleId]);
      const movedAt = now();
      for (const item of items) {
        if (!item.product_id) continue;
        await stockRepository.insert(
          { item_type: 'product', item_id: item.product_id, item_name: item.name, qty: item.qty, reason: 'venda_cancelada', moved_at: movedAt, ref_id: saleId },
          db,
        );
      }
      await saleRepository.update(saleId, { status: 'cancelada' }, db);
      const tx = await db.getFirstAsync('SELECT id FROM transactions WHERE sale_id = ? AND deleted = 0', [saleId]);
      if (tx) await transactionRepository.remove(tx.id, db);
    });
  },
};

