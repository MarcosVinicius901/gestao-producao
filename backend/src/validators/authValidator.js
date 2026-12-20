import { AppError } from '../utils/AppError.js';
import { MESSAGES } from '../constants/messages.js';
import { LIMITS } from '../constants/strings.js';
import { normalizeEmail, normalizePhone } from '../utils/phone.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const assertPassword = (password) => {
  if (typeof password !== 'string' || password.length < LIMITS.minPasswordLength) {
    throw new AppError(MESSAGES.passwordShort, 422, 'PASSWORD_SHORT');
  }
};

export const validateRegister = (body = {}) => {
  const name = String(body.name ?? '').trim();
  const email = normalizeEmail(body.email);
  const phone = normalizePhone(body.phone);
  if (!name) throw new AppError(MESSAGES.nameRequired, 422, 'NAME_REQUIRED');
  if (!email && !phone) throw new AppError(MESSAGES.contactRequired, 422, 'CONTACT_REQUIRED');
  if (email && !EMAIL_REGEX.test(email)) throw new AppError('Confira o e-mail digitado.', 422, 'EMAIL_INVALID');
  if (phone && (phone.length < 10 || phone.length > 13)) {
    throw new AppError('Confira o telefone digitado (com DDD).', 422, 'PHONE_INVALID');
  }
  assertPassword(body.password);
  if (!body.accepted_terms) throw new AppError(MESSAGES.termsRequired, 422, 'TERMS_REQUIRED');
  return { name, email: email || null, phone: phone || null, password: body.password, photo: body.photo ?? null };
};

export const validateLogin = (body = {}) => {
  if (!String(body.login ?? '').trim() || !body.password) {
    throw new AppError(MESSAGES.invalidCredentials, 401, 'INVALID_CREDENTIALS');
  }
  return { login: String(body.login), password: String(body.password) };
};

export const validateForgot = (body = {}) => {
  if (!String(body.login ?? '').trim()) throw new AppError(MESSAGES.contactRequired, 422, 'CONTACT_REQUIRED');
  return { login: String(body.login) };
};

export const validateCode = (body = {}) => {
  const code = String(body.code ?? '').replace(/\D/g, '');
  if (code.length !== 6) throw new AppError(MESSAGES.codeInvalid, 422, 'CODE_INVALID');
  return { login: String(body.login ?? ''), code };
};

export const validateReset = (body = {}) => {
  assertPassword(body.new_password);
  return { resetToken: String(body.reset_token ?? ''), newPassword: body.new_password };
};

export const validateChangePassword = (body = {}) => {
  assertPassword(body.new_password);
  return { currentPassword: String(body.current_password ?? ''), newPassword: body.new_password };
};

export const validateProfile = (body = {}) => {
  const fields = {};
  const allowed = ['name', 'phone', 'email', 'photo', 'kind', 'business_name', 'community', 'city', 'state'];
  for (const key of allowed) {
    if (body[key] === undefined) continue;
    fields[key] = body[key] === '' ? null : body[key];
  }
  if (body.produces !== undefined) {
    fields.produces = Array.isArray(body.produces) ? body.produces.join(',') : String(body.produces || '');
  }
  if (fields.name !== undefined && !String(fields.name ?? '').trim()) {
    throw new AppError(MESSAGES.nameRequired, 422, 'NAME_REQUIRED');
  }
  if (fields.phone) fields.phone = normalizePhone(fields.phone);
  if (fields.email) fields.email = normalizeEmail(fields.email);
  return fields;
};
