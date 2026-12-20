/** Mantém só os números do telefone (ex.: "(77) 99999-0000" -> "77999990000"). */
export const normalizePhone = (value) => String(value ?? '').replace(/\D/g, '');

export const normalizeEmail = (value) => String(value ?? '').trim().toLowerCase();

/** Separa se o texto digitado é e-mail ou telefone. */
export const parseLogin = (value) => {
  const text = String(value ?? '').trim();
  if (text.includes('@')) return { email: normalizeEmail(text), phone: null };
  return { email: null, phone: normalizePhone(text) };
};
