import React from 'react';
import { AppText } from './AppText';
import { money } from '../../utils/format';
import { useTheme } from '../../contexts/ThemeContext';

/** tone: green (dinheiro que entra) | red (saída) | text */
export function Money({ value, tone = 'text', variant = 'label', prefix = '', style, align }) {
  const c = useTheme().colors;
  const color = tone === 'green' ? c.green : tone === 'red' ? c.red : tone === 'white' ? c.white : c.text;
  return <AppText variant={variant} weight="bold" color={color} style={style} align={align}>{`${prefix}${money(value)}`}</AppText>;
}
