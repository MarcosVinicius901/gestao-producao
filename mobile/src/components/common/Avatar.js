import React from 'react';
import { Image, View } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '../../contexts/ThemeContext';
import { initials } from '../../utils/format';

export function Avatar({ name, uri, size = 44 }) {
  const c = useTheme().colors;
  if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.primaryLight }} />;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
      <AppText variant="small" weight="bold" color={c.primary}>{initials(name)}</AppText>
    </View>
  );
}
