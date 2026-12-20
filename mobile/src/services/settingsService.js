import { settingsRepository } from '../repositories/settingsRepository';

export const DEFAULT_SETTINGS = {
  fontSize: 'normal', // normal | large | xlarge
  highContrast: false,
  themeMode: 'light',
  alertLowStock: true,
  alertDueBills: true,
};

export const settingsService = {
  async load() {
    const saved = await settingsRepository.get('app_settings', {});
    return { ...DEFAULT_SETTINGS, ...saved };
  },
  async save(settings) {
    await settingsRepository.set('app_settings', settings);
    return settings;
  },
};
