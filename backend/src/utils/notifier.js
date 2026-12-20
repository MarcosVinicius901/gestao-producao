import { env } from '../config/environment.js';

export async function sendResetCode({ email, phone }, code) {
  if (env.resetCodeDebug) return;
  const response = await fetch(process.env.RESET_WEBHOOK_URL, {
    method: 'POST',
    redirect: 'error',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.RESET_WEBHOOK_TOKEN,
    },
    body: JSON.stringify({ email, phone, code }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Delivery failed');
}
