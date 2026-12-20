import bcrypt from 'bcryptjs';
import { randomUUID, randomInt } from 'node:crypto';
import { userRepository } from '../repositories/userRepository.js';
import { resetRepository } from '../repositories/resetRepository.js';
import { syncRepository } from '../repositories/syncRepository.js';
import { toPublicUser } from '../models/userModel.js';
import { AppError } from '../utils/AppError.js';
import { MESSAGES } from '../constants/messages.js';
import { LIMITS } from '../constants/strings.js';
import { signToken, verifyToken } from '../utils/jwt.js';
import { parseLogin } from '../utils/phone.js';
import { sendResetCode } from '../utils/notifier.js';
import { env } from '../config/environment.js';

const sessionFor = (user) => ({
  token: signToken({ sub: user.id }),
  user: toPublicUser(user),
});

const findUserByLogin = async (login) => {
  const parsed = parseLogin(login);
  return userRepository.findByLogin(parsed);
};

export const authService = {
  async register(data) {
    if (data.email && (await userRepository.findByEmail(data.email))) {
      throw new AppError(MESSAGES.emailInUse, 409, 'EMAIL_IN_USE');
    }
    if (data.phone && (await userRepository.findByPhone(data.phone))) {
      throw new AppError(MESSAGES.phoneInUse, 409, 'PHONE_IN_USE');
    }
    const now = Date.now();
    const user = {
      id: randomUUID(),
      name: data.name,
      business_name: data.business_name,
      phone: data.phone,
      email: data.email,
      password_hash: await bcrypt.hash(data.password, 10),
      photo: data.photo,
      accepted_terms_at: now,
      created_at: now,
      updated_at: now,
    };
    await userRepository.create(user);
    return sessionFor(await userRepository.findById(user.id));
  },

  async login({ login, password }) {
    const user = await findUserByLogin(login);
    const ok = user && (await bcrypt.compare(password, user.password_hash));
    if (!ok) throw new AppError(MESSAGES.invalidCredentials, 401, 'INVALID_CREDENTIALS');
    return sessionFor(user);
  },

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError(MESSAGES.userNotFound, 404, 'USER_NOT_FOUND');
    return toPublicUser(user);
  },

  async updateProfile(userId, fields) {
    const profile = { ...await this.getProfile(userId), ...fields };
    if (!profile.email && !profile.phone) throw new AppError(MESSAGES.contactRequired, 422, 'CONTACT_REQUIRED');
    if (fields.email && fields.email !== (await userRepository.findById(userId))?.email) {
      const other = await userRepository.findByEmail(fields.email);
      if (other && other.id !== userId) throw new AppError(MESSAGES.emailInUse, 409, 'EMAIL_IN_USE');
    }
    if (fields.phone) {
      const other = await userRepository.findByPhone(fields.phone);
      if (other && other.id !== userId) throw new AppError(MESSAGES.phoneInUse, 409, 'PHONE_IN_USE');
    }
    await userRepository.update(userId, fields);
    return this.getProfile(userId);
  },

  async requestResetCode({ login }) {
    if (!env.resetCodeDebug && !(process.env.RESET_WEBHOOK_URL?.startsWith('https://') && process.env.RESET_WEBHOOK_TOKEN))
      throw new AppError('Recuperação de senha indisponível. Contate o suporte.', 503, 'DELIVERY_UNAVAILABLE');
    const user = await findUserByLogin(login);
    // Não revela se a conta existe: a resposta é sempre a mesma.
    const response = { sent: true };
    if (!user) return response;
    const code = String(randomInt(0, 1000000)).padStart(6, '0');
    await resetRepository.create({
      userId: user.id,
      codeHash: await bcrypt.hash(code, 8),
      expiresAt: Date.now() + LIMITS.resetCodeMinutes * 60 * 1000,
    });
    await sendResetCode({ email: user.email, phone: user.phone }, code);
    if (env.resetCodeDebug) response.debug_code = code;
    return response;
  },

  async verifyResetCode({ login, code }) {
    const user = await findUserByLogin(login);
    if (!user) throw new AppError(MESSAGES.codeInvalid, 400, 'CODE_INVALID');
    const reset = await resetRepository.findActive(user.id);
    if (!reset || reset.attempts >= 5) throw new AppError(MESSAGES.codeInvalid, 400, 'CODE_INVALID');
    const ok = await bcrypt.compare(code, reset.code_hash);
    if (!ok) {
      await resetRepository.addAttempt(reset.id);
      throw new AppError(MESSAGES.codeInvalid, 400, 'CODE_INVALID');
    }
    await resetRepository.markUsed(reset.id);
    return { reset_token: signToken({ sub: user.id, purpose: 'reset' }, '15m') };
  },

  async resetPassword({ resetToken, newPassword }) {
    let payload;
    try {
      payload = verifyToken(resetToken);
    } catch {
      throw new AppError(MESSAGES.resetTokenInvalid, 400, 'RESET_TOKEN_INVALID');
    }
    if (payload.purpose !== 'reset') throw new AppError(MESSAGES.resetTokenInvalid, 400, 'RESET_TOKEN_INVALID');
    await userRepository.updatePassword(payload.sub, await bcrypt.hash(newPassword, 10));
    return { changed: true };
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError(MESSAGES.userNotFound, 404, 'USER_NOT_FOUND');
    if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
      throw new AppError(MESSAGES.currentPasswordWrong, 400, 'CURRENT_PASSWORD_WRONG');
    }
    await userRepository.updatePassword(userId, await bcrypt.hash(newPassword, 10));
    return { changed: true };
  },

  async deleteAccount(userId) {
    await syncRepository.removeAllFromUser(userId);
    await userRepository.remove(userId);
    return { deleted: true };
  },
};
