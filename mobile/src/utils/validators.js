import { onlyDigits } from './format';

export const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(text ?? '').trim());

export const isPhone = (text) => {
  const d = onlyDigits(text);
  return d.length >= 10 && d.length <= 13;
};

export const isLoginValid = (text) => {
  const value = String(text ?? '').trim();
  return value.includes('@') ? isEmail(value) : isPhone(value);
};

export const isPasswordValid = (text) => String(text ?? '').length >= 6;

export const required = (value) => String(value ?? '').trim().length > 0;
