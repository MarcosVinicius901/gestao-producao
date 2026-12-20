import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';

export function CheckBox({ checked, onChange, children, label }) {
  const c = useTheme().colors;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}
    >
      <View
        style={{
          width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: checked ? c.primary : c.text,
          backgroundColor: checked ? c.primary : c.surface, alignItems: 'center', justifyContent: 'center',
        }}
      >
        {checked ? <Icon name="checkmark" size={16} color={c.white} /> : null}
      </View>
      {children || <AppText variant="small" style={{ flex: 1 }}>{label}</AppText>}
    </Pressable>
  );
}
