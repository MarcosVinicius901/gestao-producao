import { settingsRepository } from '../repositories/settingsRepository';
import { api } from './api';
import { isNetworkError } from '../utils/errors';

export const profileService = {
  get: () => settingsRepository.get('profile', null),
  save: (profile) => settingsRepository.set('profile', profile),

  isSetupDone: () => settingsRepository.get('setup_done', false),
  setSetupDone: (done) => settingsRepository.set('setup_done', done),
  isOnboardingSeen: () => settingsRepository.get('onboarding_seen', false),
  setOnboardingSeen: () => settingsRepository.set('onboarding_seen', true),

  /**
   * Salva o perfil. Com internet envia ao servidor na hora (e mostra erros como "telefone já cadastrado").
   * Sem internet guarda no aparelho e envia depois.
   */
  async update(fields) {
    const current = (await this.get()) || {};
    try {
      const { data } = await api.put('/auth/me', fields);
      const merged = { ...current, ...data.user };
      await this.save(merged);
      await settingsRepository.set('profile_dirty', false);
      return merged;
    } catch (error) {
      if (!isNetworkError(error)) throw error;
      const merged = { ...current, ...fields };
      await this.save(merged);
      await settingsRepository.set('profile_dirty', true);
      return merged;
    }
  },

  /** Chamado pela sincronização: envia o perfil pendente. */
  async pushIfDirty() {
    const dirty = await settingsRepository.get('profile_dirty', false);
    if (!dirty) return;
    const profile = await this.get();
    if (!profile) return;
    const { id, ...fields } = profile;
    await api.put('/auth/me', fields);
    await settingsRepository.set('profile_dirty', false);
  },
};
