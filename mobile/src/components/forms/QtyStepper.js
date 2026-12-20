import React, { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { useTheme } from '../../contexts/ThemeContext';
import { fontFamily } from '../../constants/typography';
import { parseNumber, qty, round3 } from '../../utils/format';

/** Quantidade com botões − e +. Aceita números quebrados (ex.: 1,5 kg). */
export function QtyStepper({ value, onChange, min = 0, step = 1, unit, label, inline = true }) {
  const theme = useTheme();
  const c = theme.colors;
  const [text, setText] = useState(qty(value));

  useEffect(() => {
    setText(qty(value));
  }, [value]);

  const commit = (n) => onChange(Math.max(min, round3(n)));
  const button = (icon, onPress, label2) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label2}
      onPress={onPress}
      style={{ width: 46, height: 46, borderRadius: 10, backgroundColor: '#D9D4DF', alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name={icon} size={22} color={c.text} />
    </Pressable>
  );

  const control = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {button('remove', () => commit((value || 0) - step), 'Diminuir')}
      <TextInput
        accessibilityLabel={label || 'Quantidade'}
        value={text}
        keyboardType="decimal-pad"
        onChangeText={(t) => {
          setText(t);
          const n = parseNumber(t);
          if (Number.isFinite(n) && n >= min) onChange(round3(n));
        }}
        onBlur={() => setText(qty(value))}
        selectTextOnFocus
        style={{
          minWidth: 64, height: 46, textAlign: 'center', fontFamily: fontFamily.bold, fontSize: Math.round(18 * theme.fontScale),
          color: c.text, backgroundColor: c.surface, borderRadius: 10, borderWidth: theme.borderWidth, borderColor: c.border,
        }}
      />
      {button('add', () => commit((value || 0) + step), 'Aumentar')}
      {unit ? <AppText weight="bold" color={c.textMuted}>{unit}</AppText> : null}
    </View>
  );

  if (!label) return control;
  return (
    <View style={{ flexDirection: inline ? 'row' : 'column', alignItems: inline ? 'center' : 'flex-start', justifyContent: 'space-between', gap: 8 }}>
      <AppText weight="bold">{label}</AppText>
      {control}
    </View>
  );
}
