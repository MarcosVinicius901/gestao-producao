import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { BottomSheet } from '../common/BottomSheet';
import { CalendarGrid } from './CalendarGrid';
import { useTheme } from '../../contexts/ThemeContext';
import { dateLong } from '../../utils/format';
import { dimensions } from '../../constants/dimensions';

/** Campo de data. value em ms. Por padrão não deixa escolher dias futuros (use allowFuture). */
export function DateField({ label, value, onChange, allowFuture = false, format = dateLong }) {
  const theme = useTheme();
  const c = theme.colors;
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label ? <AppText weight="bold">{label}</AppText> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label || 'Escolher data'}
        onPress={() => setOpen(true)}
        style={{
          flexDirection: 'row', alignItems: 'center', minHeight: dimensions.inputHeight, paddingHorizontal: 12,
          backgroundColor: c.surface, borderRadius: 10, borderWidth: theme.borderWidth, borderColor: c.border,
        }}
      >
        <AppText style={{ flex: 1 }}>{format(value)}</AppText>
        <Icon name="calendar-outline" size={22} />
      </Pressable>
      <BottomSheet visible={open} title="Escolha o dia" onClose={() => setOpen(false)}>
        <CalendarGrid
          selected={value}
          maxDate={allowFuture ? undefined : Date.now()}
          onSelect={(ms) => {
            // mantém a hora atual para ordenar corretamente no histórico
            const now = new Date();
            const picked = new Date(ms);
            picked.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0);
            onChange(picked.getTime());
            setOpen(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}
