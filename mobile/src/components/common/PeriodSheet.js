import React from 'react';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { OptionRow } from './OptionRow';
import { PERIODS } from '../../utils/periods';

/** Escolha de período (Hoje, Esta semana, Este mês...). "Escolher datas" abre o calendário. */
export function PeriodSheet({ visible, value, onClose, onApply, onPickDates }) {
  const [draft, setDraft] = React.useState(value);
  React.useEffect(() => {
    if (visible) setDraft(value);
  }, [visible, value]);
  return (
    <BottomSheet visible={visible} title="Escolher o período" onClose={onClose}>
      {PERIODS.map((p) => (
        <OptionRow key={p.key} label={p.label} selected={draft === p.key} onPress={() => (p.key === 'datas' ? onPickDates() : setDraft(p.key))} />
      ))}
      <Button title="Aplicar" onPress={() => onApply(draft)} />
    </BottomSheet>
  );
}
