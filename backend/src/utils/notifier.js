import { env } from '../config/environment.js';
import { STRINGS } from '../constants/strings.js';

/**
 * Envio do código de recuperação de senha.
 * Para produção, troque o conteúdo desta função pelo seu provedor de SMS ou e-mail
 * (Twilio, Zenvia, AWS SNS, SendGrid, etc.).
 */
export const sendResetCode = async ({ email, phone }, code) => {
  const destino = email || phone;
  if (env.resetCodeDebug) {
    console.log(`[DEV] Código de recuperação para ${destino}: ${code}`);
  } else {
    console.warn(`Nenhum provedor de envio configurado. ${STRINGS.resetCodeText('******')} -> ${destino}`);
  }
};
