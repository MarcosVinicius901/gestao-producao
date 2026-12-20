import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '../../contexts/ThemeContext';

/** options: [{ value, label, color? }] */
export function Segmented({ options, value, onChange }) {
  const c = useTheme().colors;
  return (
    <View style={{ flexDirection: 'row', backgroundColor: '#DADADA', borderRadius: 14, padding: 3 }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={{
              flex: 1, minHeight: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
              backgroundColor: selected ? option.color || c.primaryDark : 'transparent',
            }}
          >
            <AppText weight="bold" variant="small" color={selected ? c.white : c.text}>{option.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
