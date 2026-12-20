import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

/** Cria estilos que acompanham o tema (tamanho da letra e contraste). */
export const useThemedStyles = (factory) => {
  const theme = useTheme();
  return useMemo(() => StyleSheet.create(factory(theme)), [theme, factory]);
};
