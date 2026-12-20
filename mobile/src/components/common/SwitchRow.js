import React from 'react';
import { Switch, View } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '../../contexts/ThemeContext';

export function SwitchRow({ label, hint, value, onValueChange }) {
  const c = useTheme().colors;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.surface, borderRadius: 12, padding: 12, minHeight: 56 }}>
      <View style={{ flex: 1 }}>
        <AppText weight="bold">{label}</AppText>
        {hint ? <AppText variant="caption" color={c.textMuted}>{hint}</AppText> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#BDBDBD', true: c.green }}
        thumbColor={c.white}
        accessibilityLabel={label}
      />
    </View>
  );
}
