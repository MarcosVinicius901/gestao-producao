import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';

/** Linha de escolha única (bolinha) ou múltipla (quadrado). */
export function OptionRow({ label, hint, icon, selected, onPress, multiple }) {
  const c = useTheme().colors;
  return (
    <Pressable
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: Boolean(selected) }}
      onPress={onPress}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, padding: 12, borderRadius: 12,
        backgroundColor: selected ? c.primaryLight : c.surface, borderWidth: selected ? 2 : 1,
        borderColor: selected ? c.primary : c.border,
      }}
    >
      {icon ? (
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.primaryDark, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={18} color={c.white} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <AppText weight="bold">{label}</AppText>
        {hint ? <AppText variant="caption" color={c.textMuted}>{hint}</AppText> : null}
      </View>
      <View
        style={{
          width: 22, height: 22, borderRadius: multiple ? 6 : 11, borderWidth: 2,
          borderColor: selected ? c.primary : c.border, backgroundColor: multiple && selected ? c.primary : 'transparent',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        {selected ? (multiple ? <Icon name="checkmark" size={14} color={c.white} /> : <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.primary }} />) : null}
      </View>
    </Pressable>
  );
}
