import { light } from './light';
import { dark } from './dark';
import { fontScales } from '../constants/typography';

/** Monta o tema final a partir das opções de Configurações. */
export const buildTheme = ({ mode = 'light', fontSize = 'normal', highContrast = false } = {}) => {
  const base = mode === 'dark' ? dark : light;
  const colors = { ...base.colors };
  if (highContrast) {
    colors.text = mode === 'dark' ? '#FFFFFF' : '#000000';
    colors.textMuted = mode === 'dark' ? '#E0E0E0' : '#222222';
    colors.border = mode === 'dark' ? '#BDBDBD' : '#333333';
    colors.primary = mode === 'dark' ? '#B9A2FF' : '#2A0768';
    colors.green = '#006B35';
    colors.red = '#B00020';
  }
  return {
    name: base.name,
    colors,
    fontScale: fontScales[fontSize] || 1,
    borderWidth: highContrast ? 2 : 1,
    highContrast,
  };
};
