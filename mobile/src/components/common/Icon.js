import React from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';

/** set: 'ion' (padrão) ou 'mci' */
export function Icon({ name, size = 22, color, set = 'ion' }) {
  const theme = useTheme();
  const Component = set === 'mci' ? MaterialCommunityIcons : Ionicons;
  return <Component name={name} size={size} color={color || theme.colors.text} />;
}
