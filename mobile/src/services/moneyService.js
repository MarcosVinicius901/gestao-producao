import { transactionRepository } from '../repositories/transactionRepository';
import { now } from '../utils/id';
import { round2 } from '../utils/format';

export const moneyService = {
  async summary(from, to) {
    const [totals, items] = await Promise.all([
      transactionRepository.cashTotals(from, to),
      transactionRepository.listBetween(from, to),
    ]);
    return { income: totals.entrada, expense: totals.gasto, balance: round2(totals.entrada - totals.gasto), items };
  },

  /**
   * kind: 'entrada' | 'gasto'. Se pending = true vira conta a receber / a pagar (com vencimento).
   */
  add({ kind, amount, category, description, date, paymentMethod, pending = false, dueDate = null }) {
    const when = date || now();
    return transactionRepository.insert({
      type: kind,
      amount: round2(amount),
      category,
      description: description?.trim() || null,
      date: when,
      payment_method: pending ? null : paymentMethod,
      status: pending ? 'pendente' : 'pago',
      due_date: pending ? dueDate : null,
      paid_at: pending ? null : when,
    });
  },

  get: (id) => transactionRepository.getById(id),
  pending: (type) => transactionRepository.pending(type),
  pendingTotal: (type) => transactionRepository.pendingTotal(type),

  /** "Marcar como recebido" / "Marcar como pago": baixa a conta e lança no dinheiro de hoje. */
  markPaid: (id) => transactionRepository.update(id, { status: 'pago', paid_at: now() }),
};
