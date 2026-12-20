import { productionRepository, productionItemRepository } from '../repositories/productionRepository';
import { stockRepository } from '../repositories/stockRepository';
import { rawMaterialRepository } from '../repositories/rawMaterialRepository';
import { productRepository } from '../repositories/productRepository';
import { unitOfWork } from '../repositories/unitOfWork';
import { now } from '../utils/id';
import { round2, round3, startOfDay, endOfDay } from '../utils/format';

export const productionService = {
  async summary() {
    const d = new Date();
    const from = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
    const to = endOfDay();
    const [count, recent] = await Promise.all([
      productionRepository.countBetween(from, to),
      productionRepository.listBetween(0, to, 8),
    ]);
    return { count, recent };
  },

  get: (id) => productionRepository.getWithItems(id),
  products: () => productRepository.listWithStock(),
  materials: () => rawMaterialRepository.listWithStock(),

  /** Custo estimado = soma (quantidade usada × preço pago) de cada matéria-prima. */
  estimateCost(items) {
    return round2(items.reduce((sum, it) => sum + it.qty * (it.raw.price || 0), 0));
  },

  /**
   * product: produto com estoque; items: [{ raw, qty }]
   * Soma o produto ao estoque e tira a matéria-prima usada.
   */
  async create({ product, qty, date, items }) {
    const produced = round3(qty);
    if (!(produced > 0)) throw new Error('Informe quanto você produziu.');
    const producedAt = date || now();
    const totalCost = this.estimateCost(items);
    return unitOfWork(async (db) => {
      const production = await productionRepository.insert(
        { product_id: product.id, product_name: product.name, qty: produced, produced_at: producedAt, total_cost: totalCost },
        db,
      );
      await stockRepository.insert(
        { item_type: 'product', item_id: product.id, item_name: product.name, qty: produced, reason: 'produzi', moved_at: producedAt, ref_id: production.id },
        db,
      );
      for (const { raw, qty: used } of items) {
        const usedQty = round3(used);
        if (!(usedQty > 0)) continue;
        await productionItemRepository.insert(
          { production_id: production.id, raw_material_id: raw.id, name: raw.name, qty: usedQty, cost: round2(usedQty * (raw.price || 0)) },
          db,
        );
        await stockRepository.insert(
          { item_type: 'raw', item_id: raw.id, item_name: raw.name, qty: -usedQty, reason: 'usei', moved_at: producedAt, ref_id: production.id, unit_cost: raw.price },
          db,
        );
      }
      return { production, totalCost, unitCost: round2(totalCost / produced), newStock: round3((product.stock || 0) + produced) };
    });
  },
};

export const todayRange = () => ({ from: startOfDay(), to: endOfDay() });
