import { startOfDay, endOfDay, addDays, dateBR } from './format';

export const PERIODS = [
  { key: 'hoje', label: 'Hoje' },
  { key: 'semana', label: 'Esta semana' },
  { key: 'mes', label: 'Este mês' },
  { key: 'mes_passado', label: 'Mês passado' },
  { key: 'tres_meses', label: 'Últimos 3 meses' },
  { key: 'datas', label: 'Escolher datas' },
];

/** key + (from,to opcionais para "datas") -> { key, label, from, to } */
export const resolvePeriod = (key = 'mes', custom = {}, today = Date.now()) => {
  const d = new Date(today);
  switch (key) {
    case 'hoje':
      return { key, label: 'Hoje', from: startOfDay(today), to: endOfDay(today) };
    case 'semana': {
      const weekday = (d.getDay() + 6) % 7; // segunda = 0
      return { key, label: 'Esta semana', from: startOfDay(addDays(today, -weekday)), to: endOfDay(today) };
    }
    case 'mes_passado': {
      const from = new Date(d.getFullYear(), d.getMonth() - 1, 1).getTime();
      const to = endOfDay(new Date(d.getFullYear(), d.getMonth(), 0).getTime());
      return { key, label: 'Mês passado', from, to };
    }
    case 'tres_meses': {
      const from = new Date(d.getFullYear(), d.getMonth() - 2, 1).getTime();
      return { key, label: 'Últimos 3 meses', from, to: endOfDay(today) };
    }
    case 'datas': {
      const from = startOfDay(custom.from ?? today);
      const to = endOfDay(custom.to ?? today);
      return { key, label: `${dateBR(from)} a ${dateBR(to)}`, from, to, custom: { from, to } };
    }
    case 'mes':
    default:
      return {
        key: 'mes',
        label: 'Este mês',
        from: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
        to: endOfDay(today),
      };
  }
};
