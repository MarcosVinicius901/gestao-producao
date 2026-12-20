const pad = (n) => String(n).padStart(2, '0');

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const round3 = (n) => Math.round((Number(n) + Number.EPSILON) * 1000) / 1000;

const groupThousands = (intPart) => intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** 1234.5 -> "R$ 1.234,50" */
export const money = (value) => {
  const n = round2(value || 0);
  const negative = n < 0;
  const [int, dec] = Math.abs(n).toFixed(2).split('.');
  return `${negative ? '-' : ''}R$ ${groupThousands(int)},${dec}`;
};

/** 5200 -> "R$ 5.200" (sem centavos, para gráficos) */
export const moneyShort = (value) => {
  const n = Math.round(value || 0);
  return `${n < 0 ? '-' : ''}R$ ${groupThousands(String(Math.abs(n)))}`;
};

/** 12 -> "12"; 1.5 -> "1,5" */
export const qty = (value) => {
  const n = round3(value || 0);
  const [int, dec] = String(Math.abs(n)).split('.');
  return `${n < 0 ? '-' : ''}${groupThousands(int)}${dec ? `,${dec}` : ''}`;
};

export const qtyUnit = (value, unitShort) => `${qty(value)} ${unitShort || ''}`.trim();

/** "1.234,56" ou "1234.56" -> 1234.56 */
export const parseNumber = (text) => {
  if (typeof text === 'number') return text;
  const raw = String(text ?? '').trim();
  if (!raw) return 0;
  const normalized = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
};

export const dateBR = (ms) => {
  const d = new Date(ms);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const dateShort = (ms) => {
  const d = new Date(ms);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
};

export const timeBR = (ms) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const startOfDay = (ms = Date.now()) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export const endOfDay = (ms = Date.now()) => {
  const d = new Date(ms);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
};

export const addDays = (ms, days) => {
  const d = new Date(ms);
  d.setDate(d.getDate() + days);
  return d.getTime();
};

export const diffDays = (ms, base = Date.now()) => Math.round((startOfDay(ms) - startOfDay(base)) / 86400000);

const dayName = (ms) => {
  const diff = diffDays(ms);
  if (diff === 0) return 'Hoje';
  if (diff === -1) return 'Ontem';
  return null;
};

/** "Hoje, 14:30" | "Ontem, 16:20" | "17/12, 10:05" */
export const dateTimeLabel = (ms) => `${dayName(ms) || dateShort(ms)}, ${timeBR(ms)}`;

/** "Hoje, 19/12/2026" | "17/12/2026" */
export const dateLong = (ms) => {
  const name = dayName(ms);
  return name ? `${name}, ${dateBR(ms)}` : dateBR(ms);
};

/** "Hoje" | "Ontem" | "17/12" */
export const dayLabel = (ms) => dayName(ms) || dateShort(ms);

/** "vence amanhã" | "Em 7 dias" | "Venceu há 2 dias" */
export const dueLabel = (ms) => {
  const diff = diffDays(ms);
  if (diff < -1) return `Venceu há ${-diff} dias`;
  if (diff === -1) return 'Venceu ontem';
  if (diff === 0) return 'Vence hoje';
  if (diff === 1) return 'Vence amanhã';
  return `Em ${diff} dias`;
};

export const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

export const monthName = (ms = Date.now()) => MONTHS[new Date(ms).getMonth()];

export const initials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
};

export const onlyDigits = (text) => String(text ?? '').replace(/\D/g, '');

/** "77999990000" -> "(77) 99999-0000" */
export const phoneMask = (text) => {
  const d = onlyDigits(text).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

export const firstName = (name = '') => String(name).trim().split(/\s+/)[0] || '';

export const pluralize = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const receiptNumber = (n) => String(n || 0).padStart(4, '0');
