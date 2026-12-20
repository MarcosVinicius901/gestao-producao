import * as XLSX from 'xlsx';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { money, qty } from '../utils/format';

const escapeHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const safeName = (text) => String(text).replace(/[^a-zA-Z0-9_-]+/g, '_');

/** Linhas de cada aba, usadas tanto no Excel quanto no PDF. */
export const reportSections = (r) => [
  {
    title: 'Resumo',
    rows: [
      ['Período', r.period.label],
      ['Vendas', money(r.summary.sales)],
      ['Lucro', money(r.summary.profit)],
      ['Pedidos', String(r.summary.orders)],
      ['Ticket médio', money(r.summary.ticket)],
    ],
  },
  {
    title: 'Vendas',
    rows: [
      ['Mais vendidos', 'Quantidade', 'Valor'],
      ...r.salesTab.top.map((t) => [t.name, `${qty(t.qty)} ${t.unit}`, money(t.amount)]),
      ['', '', ''],
      ['Como pagaram', 'Porcentagem', 'Valor'],
      ...r.salesTab.payments.map((p) => [p.label, `${p.percent}%`, money(p.total)]),
    ],
  },
  {
    title: 'Produção',
    rows: [
      ['Produções', String(r.productionTab.runs)],
      ['Custo total', money(r.productionTab.cost)],
      ['', ''],
      ['Produzido por produto', 'Quantidade'],
      ...r.productionTab.byProduct.map((p) => [p.name, `${qty(p.qty)} ${p.unit}`]),
      ['', ''],
      ['Mais usada na produção', 'Quantidade'],
      ...r.productionTab.materials.map((m) => [m.name, `${qty(m.qty)} ${m.unit}`]),
    ],
  },
  {
    title: 'Dinheiro',
    rows: [
      ['Entrou', money(r.moneyTab.income)],
      ['Saiu', money(r.moneyTab.expense)],
      ['Sobrou', money(r.moneyTab.left)],
      ['', ''],
      ['Para onde foi o dinheiro', 'Valor'],
      ...r.moneyTab.byCategory.map((c) => [c.category, money(c.total)]),
    ],
  },
  {
    title: 'Estoque',
    rows: [
      ['Valor em estoque', money(r.stockTab.value)],
      ['', '', ''],
      ['Item', 'Tipo', 'Em estoque'],
      ...r.stockTab.lines.map((l) => [l.name, l.kind, `${qty(l.stock)} ${l.unit}`]),
    ],
  },
];

const shareFile = async (file, mimeType, title) => {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Este aparelho não permite compartilhar arquivos.');
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: title });
};

export const exportService = {
  reportHtml(report, businessName = '') {
    const sections = reportSections(report)
      .map(
        (s) => `<h2>${escapeHtml(s.title)}</h2><table>${s.rows
          .map((row) => `<tr>${row.map((c, i) => `<td class="${i ? 'r' : ''}">${escapeHtml(c)}</td>`).join('')}</tr>`)
          .join('')}</table>`,
      )
      .join('');
    return `<html><head><meta charset="utf-8"/><style>
      body{font-family:Arial,Helvetica,sans-serif;padding:24px;color:#111}
      h1{font-size:22px;margin:0 0 4px} h2{font-size:16px;margin:22px 0 6px;color:#2A0768}
      table{width:100%;border-collapse:collapse;font-size:13px} td{padding:5px 4px;border-bottom:1px solid #ddd} .r{text-align:right}
    </style></head><body><h1>${escapeHtml(businessName || 'Relatório')}</h1>
    <p>Relatório · ${escapeHtml(report.period.label)}</p>${sections}</body></html>`;
  },

  async exportExcel(report) {
    const workbook = XLSX.utils.book_new();
    reportSections(report).forEach((section) => {
      const sheet = XLSX.utils.aoa_to_sheet(section.rows);
      sheet['!cols'] = [{ wch: 30 }, { wch: 18 }, { wch: 18 }];
      XLSX.utils.book_append_sheet(workbook, sheet, section.title);
    });
    const base64 = XLSX.write(workbook, { type: 'base64', bookType: 'xlsx' });
    const file = new File(Paths.cache, `Relatorio_${safeName(report.period.label)}.xlsx`);
    if (file.exists) file.delete();
    file.create();
    file.write(base64, { encoding: 'base64' });
    await shareFile(file, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Relatório em Excel');
  },

  async exportPdf(html, title = 'Documento') {
    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: title, UTI: 'com.adobe.pdf' });
  },

  print: (html) => Print.printAsync({ html }),
};
