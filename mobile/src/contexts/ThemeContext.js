import { useSettings } from './SettingsContext';

/** Atalho: o tema vem das Configurações (tamanho da letra, contraste). */
export const useTheme = () => useSettings().theme;
