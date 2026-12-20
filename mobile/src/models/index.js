/** Nomes e regras de cada "coisa" que o app guarda (usados por serviços e telas). */
export const ITEM_TYPE = { PRODUCT: 'product', RAW: 'raw' };
export const SALE_STATUS = { DONE: 'realizada', CANCELED: 'cancelada' };
export const TX_TYPE = { INCOME: 'entrada', EXPENSE: 'gasto' };
export const TX_STATUS = { PAID: 'pago', PENDING: 'pendente' };
export const PAYMENT = { CASH: 'dinheiro', PIX: 'pix', CARD: 'cartao', CREDIT: 'fiado' };

/** Estoque baixo: chegou no mínimo avisado, ou ficou negativo. */
export const isLowStock = (item) => (item.min_stock > 0 && item.stock <= item.min_stock) || item.stock < 0;
