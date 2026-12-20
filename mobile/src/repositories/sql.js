/** Saldo atual de um item = soma das movimentações de estoque. */
export const stockOf = (alias) =>
  `COALESCE((SELECT SUM(m.qty) FROM stock_movements m WHERE m.item_id = ${alias}.id AND m.deleted = 0), 0)`;

export const likeParam = (text) => `%${String(text ?? '').trim().replace(/[%_]/g, '')}%`;
