import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';

export function ListRow({ icon, iconSet, label, hint, onPress, color, last }) {
  const c = useTheme().colors;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, paddingVertical: 10,
        backgroundColor: c.surface, borderBottomWidth: last ? 0 : 1, borderBottomColor: '#ECECEC',
      }}
    >
      {icon ? <Icon name={icon} set={iconSet} size={22} color={color || c.primaryDark} /> : null}
      <View style={{ flex: 1 }}>
        <AppText weight="bold" color={color}>{label}</AppText>
        {hint ? <AppText variant="caption" color={c.textMuted}>{hint}</AppText> : null}
      </View>
      <Icon name="chevron-forward" size={20} color={c.textMuted} />
    </Pressable>
  );
}
