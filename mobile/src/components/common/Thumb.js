import React from 'react';
import { Image, View } from 'react-native';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';

const TYPE_ICONS = {
  'Roça e horta': 'leaf-outline',
  Criação: 'paw-outline',
  Pesca: 'fish-outline',
  Extrativismo: 'flower-outline',
  Alimentos: 'restaurant-outline',
  Artesanato: 'hammer-outline',
};

/** Foto do produto, ou um ícone do tipo quando não tem foto. */
export function Thumb({ photo, type, size = 54, rounded = 10 }) {
  const c = useTheme().colors;
  if (photo) return <Image source={{ uri: photo }} style={{ width: size, height: size, borderRadius: rounded, backgroundColor: c.primaryLight }} />;
  return (
    <View style={{ width: size, height: size, borderRadius: rounded, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={TYPE_ICONS[type] || 'cube-outline'} size={size * 0.5} color={c.primary} />
    </View>
  );
}
