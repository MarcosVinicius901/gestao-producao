import { productRepository } from '../repositories/productRepository';
import { rawMaterialRepository } from '../repositories/rawMaterialRepository';
import { stockRepository } from '../repositories/stockRepository';
import { transactionRepository } from '../repositories/transactionRepository';
import { unitOfWork } from '../repositories/unitOfWork';
import { now } from '../utils/id';
import { round2, round3 } from '../utils/format';

export const stockService = {
  async overview() {
    const [products, raws] = await Promise.all([productRepository.listWithStock(), rawMaterialRepository.listWithStock()]);
    const low = (item) => (item.min_stock > 0 && item.stock <= item.min_stock) || item.stock < 0;
    return {
      products,
      raws,
      productCount: products.length,
      rawCount: raws.length,
      productLow: products.filter(low).length,
      rawLow: raws.filter(low).length,
    };
  },

  /** Todos os itens que podem ser movimentados (produtos e matérias-primas). */
  async movableItems() {
    const [products, raws] = await Promise.all([productRepository.listWithStock(), rawMaterialRepository.listWithStock()]);
    return [
      ...products.map((p) => ({ ...p, itemType: 'product', label: p.name })),
      ...raws.map((r) => ({ ...r, itemType: 'raw', label: r.name })),
    ];
  },

  history: (filters) => stockRepository.history(filters),

  /**
   * Entrada (+) ou saída (−). Comprar matéria-prima também anota o gasto em "Meu dinheiro".
   */
  async move({ item, direction, qty, reason, date }) {
    const amount = round3(qty);
    if (!(amount > 0)) throw new Error('Informe uma quantidade maior que zero.');
    const movedAt = date || now();
    return unitOfWork(async (db) => {
      await stockRepository.insert(
        {
          item_type: item.itemType, item_id: item.id, item_name: item.name,
          qty: direction === 'in' ? amount : -amount, reason, moved_at: movedAt,
          unit_cost: item.itemType === 'raw' ? item.price : item.cost,
        },
        db,
      );
      if (direction === 'in' && reason === 'comprei' && item.itemType === 'raw' && item.price > 0) {
        await transactionRepository.insert(
          {
            type: 'gasto', amount: round2(amount * item.price), category: 'Matéria-prima', description: item.name,
            date: movedAt, payment_method: 'dinheiro', status: 'pago', paid_at: movedAt,
            counterpart: item.supplier_name || null,
          },
          db,
        );
      }
    });
  },

  // --- matéria-prima ---
  getRaw: (id) => rawMaterialRepository.getWithStock(id),

  async createRaw({ name, unit, stock, price, supplierId }) {
    return unitOfWork(async (db) => {
      const raw = await rawMaterialRepository.insert(
        { name: name.trim(), unit, price: round2(price), min_stock: 0, supplier_id: supplierId || null },
        db,
      );
      if (stock > 0) {
        await stockRepository.insert(
          { item_type: 'raw', item_id: raw.id, item_name: raw.name, qty: round3(stock), reason: 'inicial', moved_at: now(), unit_cost: round2(price) },
          db,
        );
      }
      return raw;
    });
  },

  updateRaw: (id, fields) => rawMaterialRepository.update(id, fields),
  removeRaw: (id) => rawMaterialRepository.remove(id),
};
