import { productRepository } from '../repositories/productRepository';
import { rawMaterialRepository } from '../repositories/rawMaterialRepository';
import { stockRepository } from '../repositories/stockRepository';
import { unitOfWork } from '../repositories/unitOfWork';
import { now } from '../utils/id';
import { round2, round3 } from '../utils/format';

export const productService = {
  list: (filters) => productRepository.listWithStock(filters),
  get: (id) => productRepository.getWithStock(id),
  types: () => productRepository.types(),

  async create({ name, type, unit, price, cost, minStock, stock, photo }) {
    return unitOfWork(async (db) => {
      const product = await productRepository.insert(
        { name: name.trim(), type, unit, price: round2(price), cost: round2(cost), min_stock: round3(minStock), photo: photo || null },
        db,
      );
      if (stock > 0) {
        await stockRepository.insert(
          { item_type: 'product', item_id: product.id, item_name: product.name, qty: round3(stock), reason: 'inicial', moved_at: now() },
          db,
        );
      }
      return product;
    });
  },

  update(id, { name, type, unit, price, cost, minStock, photo }) {
    return productRepository.update(id, {
      name: name.trim(), type, unit, price: round2(price), cost: round2(cost), min_stock: round3(minStock), photo: photo ?? null,
    });
  },

  remove: (id) => productRepository.remove(id),

  /** Acerta o estoque para o número contado (cria um movimento de ajuste). */
  async adjustStock(product, newQty) {
    const diff = round3(newQty - (product.stock || 0));
    if (diff === 0) return;
    await stockRepository.insert({
      item_type: 'product', item_id: product.id, item_name: product.name, qty: diff, reason: 'ajuste', moved_at: now(),
    });
  },

  /** Produtos e matérias-primas acabando, para a tela "Produtos em falta". */
  async lowStockAll() {
    const [products, raws] = await Promise.all([productRepository.lowStock(), rawMaterialRepository.lowStock()]);
    return [
      ...products.map((p) => ({ ...p, kind: 'product', kindLabel: 'Produto' })),
      ...raws.map((r) => ({ ...r, kind: 'raw', kindLabel: 'Matéria-prima' })),
    ].sort((a, b) => a.stock - b.stock);
  },
};
