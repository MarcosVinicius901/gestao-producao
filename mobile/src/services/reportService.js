import { reportRepository } from '../repositories/reportRepository';
import { productService } from './productService';
import { transactionRepository } from '../repositories/transactionRepository';
import { saleRepository } from '../repositories/saleRepository';
import { PAYMENT_METHODS, UNITS } from '../constants/strings';
import { round2, startOfDay, endOfDay, addDays } from '../utils/format';

const unitShort = (value) => UNITS.find((u) => u.value === value)?.short || value || '';
const methodLabel = (value) => PAYMENT_METHODS.find((m) => m.value === value)?.label || value;

export const reportService = {
  /** Reúne todas as abas do relatório para o período escolhido. */
  async build(period) {
    const { from, to } = period;
    const [sales, movement, salesRows, top, mix, prodSummary, producedBy, usedMaterials, byCategory, cash, stockValue, stockLines] =
      await Promise.all([
        reportRepository.salesSummary(from, to),
        reportRepository.movementTotals(from, to),
        reportRepository.salesRows(from, to),
        reportRepository.topProducts(from, to),
        reportRepository.paymentMix(from, to),
        reportRepository.productionSummary(from, to),
        reportRepository.producedByProduct(from, to),
        reportRepository.mostUsedMaterials(from, to),
        reportRepository.expensesByCategory(from, to),
        transactionRepository.cashTotals(from, to),
        reportRepository.stockValue(),
        reportRepository.stockLines(),
      ]);

    // vendas por dia da semana (segunda a domingo)
    const weekdays = Array(7).fill(0);
    salesRows.forEach((row) => {
      const index = (new Date(row.sold_at).getDay() + 6) % 7;
      weekdays[index] += row.total;
    });

    const totalMix = mix.reduce((sum, m) => sum + m.total, 0);
    const payments = mix
      .map((m) => ({ method: m.method, label: methodLabel(m.method), total: m.total, percent: totalMix ? Math.round((m.total / totalMix) * 100) : 0 }))
      .sort((a, b) => b.total - a.total);

    const lowItems = stockLines.filter((l) => (l.min_stock > 0 && l.stock <= l.min_stock) || l.stock < 0);

    return {
      period,
      summary: {
        sales: round2(sales.total),
        orders: sales.orders,
        profit: round2(movement.entrada - movement.gasto),
        ticket: sales.orders ? round2(sales.total / sales.orders) : 0,
      },
      salesTab: {
        weekdays: weekdays.map(round2),
        top: top.map((t) => ({ ...t, unit: unitShort(t.unit) })),
        payments,
      },
      productionTab: {
        runs: prodSummary.runs,
        cost: round2(prodSummary.cost),
        byProduct: producedBy.map((p) => ({ ...p, unit: unitShort(p.unit) })),
        materials: usedMaterials.map((m) => ({ ...m, unit: unitShort(m.unit) })),
      },
      moneyTab: {
        income: round2(cash.entrada),
        expense: round2(cash.gasto),
        left: round2(cash.entrada - cash.gasto),
        byCategory: byCategory.map((c) => ({ category: c.category, total: round2(c.total) })),
      },
      stockTab: {
        value: round2(stockValue.total),
        lowItems: lowItems.map((l) => ({ ...l, unit: unitShort(l.unit) })),
        lines: stockLines.map((l) => ({ ...l, unit: unitShort(l.unit) })),
      },
    };
  },

  /** Números da tela Início. */
  async home() {
    const today = Date.now();
    const monthStart = new Date(new Date(today).getFullYear(), new Date(today).getMonth(), 1).getTime();
    const weekStart = startOfDay(addDays(today, -6));
    const [todaySales, weekSales, month, low] = await Promise.all([
      reportRepository.salesSummary(startOfDay(today), endOfDay(today)),
      reportRepository.salesSummary(weekStart, endOfDay(today)),
      reportRepository.movementTotals(monthStart, endOfDay(today)),
      productService.lowStockAll(),
    ]);
    return {
      todayTotal: round2(todaySales.total),
      todayCount: todaySales.orders,
      weekOrders: weekSales.orders,
      lowCount: low.length,
      monthProfit: round2(month.entrada - month.gasto),
    };
  },

  async lastSaleId() {
    const sales = await saleRepository.all({ orderBy: 'created_at DESC', limit: 1 });
    return sales[0]?.id || null;
  },
};
