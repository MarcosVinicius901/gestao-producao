import { api, tokenStorage, publicRequest } from './api';
import { profileService } from './profileService';
import { settingsRepository } from '../repositories/settingsRepository';
import { wipeLocalData } from '../database/connection';

const hasSetup = (user) => Boolean(user?.kind || user?.business_name);

const startSession = async ({ token, user }, { setupDone }) => {
  await tokenStorage.save(token);
  await profileService.save(user);
  await profileService.setSetupDone(setupDone);
  await profileService.setOnboardingSeen();
  await settingsRepository.set('profile_dirty', false);
  return user;
};

export const authService = {
  /** Reabre a sessão guardada no aparelho (funciona sem internet). */
  async restore() {
    const token = await tokenStorage.load();
    if (!token) return null;
    const user = await profileService.get();
    if (!user) {
      await tokenStorage.clear();
      return null;
    }
    return { user, setupDone: await profileService.isSetupDone() };
  },

  async login(login, password) {
    const { data } = await api.post('/auth/login', { login, password }, publicRequest);
    // Outra conta pode ter usado o aparelho: começa limpo e baixa os dados do servidor.
    await wipeLocalData();
    const user = await startSession(data, { setupDone: hasSetup(data.user) });
    return { user, setupDone: hasSetup(user) };
  },

  async register({ name, phone, email, password, photo }) {
    const { data } = await api.post(
      '/auth/register',
      { name, phone, email, password, photo, accepted_terms: true },
      publicRequest,
    );
    await wipeLocalData();
    const user = await startSession(data, { setupDone: false });
    return { user, setupDone: false };
  },

  saveSetupProfile: (fields) => profileService.update(fields),

  async skipSetup() {
    await profileService.setSetupDone(true);
  },

  requestResetCode: async (login) => (await api.post('/auth/forgot', { login }, publicRequest)).data,
  verifyResetCode: async (login, code) => (await api.post('/auth/verify-code', { login, code }, publicRequest)).data,
  resetPassword: async (resetToken, newPassword) =>
    (await api.post('/auth/reset', { reset_token: resetToken, new_password: newPassword }, publicRequest)).data,

  changePassword: async (currentPassword, newPassword) =>
    (await api.post('/auth/change-password', { current_password: currentPassword, new_password: newPassword }, publicRequest)).data,

  async logout() {
    await wipeLocalData();
    await tokenStorage.clear();
    await settingsRepository.remove('setup_done');
  },

  async deleteAccount() {
    await api.delete('/auth/me', publicRequest);
    await this.logout();
  },
};
