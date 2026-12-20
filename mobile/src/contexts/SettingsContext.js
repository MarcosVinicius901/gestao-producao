import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { settingsService, DEFAULT_SETTINGS } from '../services/settingsService';
import { buildTheme } from '../theme';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    settingsService.load().then(setSettings);
  }, []);

  const update = useCallback(async (changes) => {
    setSettings((current) => {
      const next = { ...current, ...changes };
      settingsService.save(next);
      return next;
    });
  }, []);

  const theme = useMemo(
    () => buildTheme({ mode: settings.themeMode, fontSize: settings.fontSize, highContrast: settings.highContrast }),
    [settings.themeMode, settings.fontSize, settings.highContrast],
  );

  const value = useMemo(() => ({ settings, update, theme }), [settings, update, theme]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
