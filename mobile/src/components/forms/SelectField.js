import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { BottomSheet } from '../common/BottomSheet';
import { OptionRow } from '../common/OptionRow';
import { useTheme } from '../../contexts/ThemeContext';
import { dimensions } from '../../constants/dimensions';

/** options: [{ value, label, hint? }] */
export function SelectField({ label, required, value, options, placeholder = 'Selecione', onChange, error, sheetTitle, emptyText }) {
  const theme = useTheme();
  const c = theme.colors;
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <AppText weight="bold">
          {label}
          {required ? <AppText weight="bold" color={c.red}>{' *'}</AppText> : null}
        </AppText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label || placeholder}
        onPress={() => setOpen(true)}
        style={{
          flexDirection: 'row', alignItems: 'center', minHeight: dimensions.inputHeight, paddingHorizontal: 12,
          backgroundColor: c.surface, borderRadius: 10, borderWidth: error ? 2 : theme.borderWidth, borderColor: error ? c.red : c.border,
        }}
      >
        <AppText style={{ flex: 1 }} color={selected ? c.text : '#8A8A8A'}>{selected ? selected.label : placeholder}</AppText>
        <Icon name="chevron-down" size={20} color={c.text} />
      </Pressable>
      {error ? <AppText variant="small" color={c.red} weight="semibold">{error}</AppText> : null}
      <BottomSheet visible={open} title={sheetTitle || label} onClose={() => setOpen(false)}>
        {options.length === 0 && emptyText ? <AppText color={c.textMuted} align="center">{emptyText}</AppText> : null}
        {options.map((option) => (
          <OptionRow
            key={String(option.value)}
            label={option.label}
            hint={option.hint}
            selected={option.value === value}
            onPress={() => {
              onChange(option.value);
              setOpen(false);
            }}
          />
        ))}
      </BottomSheet>
    </View>
  );
}
