import { PAYMENT_METHODS } from '../constants/strings';
import { money, qty, dateBR, timeBR, receiptNumber } from '../utils/format';

const methodLabel = (value) => PAYMENT_METHODS.find((m) => m.value === value)?.label || value;
const escapeHtml = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const receiptService = {
  methodLabel,

  /** Dados prontos para a tela e para os textos/PDF. */
  build(sale, profile) {
    return {
      business: profile?.business_name || profile?.name || 'Meu negócio',
      place: [profile?.community, [profile?.city, profile?.state].filter(Boolean).join('/')].filter(Boolean).join(' · '),
      number: receiptNumber(sale.number),
      date: `${dateBR(sale.sold_at)}, ${timeBR(sale.sold_at)}`,
      customer: sale.customer_name || 'Cliente sem cadastro',
      items: sale.items.map((i) => ({
        line: `${qty(i.qty)} × ${i.name}`,
        amount: money(i.qty * i.unit_price),
      })),
      total: money(sale.total),
      payment: methodLabel(sale.payment_method),
      canceled: sale.status === 'cancelada',
    };
  },

  toText(data) {
    const lines = [
      data.business,
      data.place,
      '',
      `COMPROVANTE DE VENDA nº ${data.number}`,
      `Data: ${data.date}`,
      `Cliente: ${data.customer}`,
      '',
      ...data.items.map((i) => `${i.line}  ${i.amount}`),
      '',
      `TOTAL: ${data.total}`,
      `Pagamento: ${data.payment}`,
      '',
      'Obrigada pela preferência!',
    ];
    return lines.filter((l, i) => l !== '' || lines[i - 1] !== '').join('\n');
  },

  toHtml(data) {
    const rows = data.items
      .map((i) => `<tr><td>${escapeHtml(i.line)}</td><td class="r">${escapeHtml(i.amount)}</td></tr>`)
      .join('');
    return `<html><head><meta charset="utf-8"/><style>
      body{font-family:Arial,Helvetica,sans-serif;padding:24px;color:#111}
      .box{max-width:420px;margin:0 auto;border:1px solid #bbb;padding:20px;border-radius:8px}
      h1{font-size:20px;margin:0;text-align:center} p.c{text-align:center;color:#555;margin:4px 0}
      h2{font-size:15px;text-align:center;margin:18px 0 10px;letter-spacing:1px}
      table{width:100%;border-collapse:collapse;font-size:14px} td{padding:6px 0;border-bottom:1px dashed #ccc}
      .r{text-align:right} .tot{font-size:18px;font-weight:bold;margin-top:12px;display:flex;justify-content:space-between}
      .f{text-align:center;margin-top:18px;color:#555}
    </style></head><body><div class="box">
      <h1>${escapeHtml(data.business)}</h1><p class="c">${escapeHtml(data.place)}</p>
      <h2>COMPROVANTE DE VENDA</h2>
      <table><tr><td>Número</td><td class="r">${data.number}</td></tr>
      <tr><td>Data</td><td class="r">${escapeHtml(data.date)}</td></tr>
      <tr><td>Cliente</td><td class="r">${escapeHtml(data.customer)}</td></tr></table>
      <table style="margin-top:12px">${rows}</table>
      <div class="tot"><span>TOTAL</span><span>${escapeHtml(data.total)}</span></div>
      <p>Pagamento: ${escapeHtml(data.payment)}</p>
      <p class="f">Obrigada pela preferência!</p>
    </div></body></html>`;
  },
};
