import React from 'react';
import { TextField } from './TextField';
import { money, onlyDigits } from '../../utils/format';

/** Campo de valor em reais: a pessoa digita os números e o "R$ 0,00" se forma sozinho. */
export function MoneyField({ value, onChange, ...rest }) {
  const cents = Math.round((Number(value) || 0) * 100);
  return (
    <TextField
      {...rest}
      keyboardType="number-pad"
      value={money(cents / 100)}
      onChangeText={(text) => onChange(parseInt(onlyDigits(text) || '0', 10) / 100)}
      selectTextOnFocus
    />
  );
}
