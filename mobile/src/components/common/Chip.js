import React from 'react';
import { Pressable } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '../../contexts/ThemeContext';

export function Chip({ label, selected, onPress, color }) {
  const theme = useTheme();
  const c = theme.colors;
  const bg = selected ? color || c.primaryDark : c.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={onPress}
      style={{
        minHeight: 36, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center',
        backgroundColor: bg, borderWidth: 1, borderColor: selected ? bg : c.border,
      }}
    >
      <AppText variant="small" weight="semibold" color={selected ? c.white : c.text}>{label}</AppText>
    </Pressable>
  );
}
