import React from 'react';
import { TextInput, View } from 'react-native';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';
import { fontFamily } from '../../constants/typography';

export function SearchBox({ value, onChange, placeholder }) {
  const c = useTheme().colors;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.surface, borderRadius: 24, paddingHorizontal: 14, minHeight: 46, borderWidth: 1, borderColor: c.border }}>
      <Icon name="search" size={20} />
      <TextInput accessibilityLabel={placeholder} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#8A8A8A" style={{ flex: 1, fontFamily: fontFamily.regular, fontSize: 16, color: c.text }} />
    </View>
  );
}
