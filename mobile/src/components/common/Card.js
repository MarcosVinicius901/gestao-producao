import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { dimensions } from '../../constants/dimensions';

export function Card({ children, onPress, style, tone, padded = true }) {
  const theme = useTheme();
  const c = theme.colors;
  const bg = { amber: c.amber, soft: c.primaryLight, dark: c.primaryDark }[tone] || c.surface;
  const base = {
    backgroundColor: bg,
    borderRadius: dimensions.radius,
    padding: padded ? 14 : 0,
    borderWidth: theme.highContrast ? 1 : 0,
    borderColor: c.border,
  };
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}
