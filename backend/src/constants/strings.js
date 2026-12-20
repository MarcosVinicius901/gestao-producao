export const STRINGS = {
  appName: 'Gestão da Produção',
  apiRunning: 'API Gestão da Produção em funcionamento',
  resetCodeText: (code) => `Seu código para criar uma nova senha é ${code}. Ele vale por 15 minutos.`,
};

export const LIMITS = {
  resetCodeMinutes: 15,
  pushBatchMax: 200,
  pullPageSize: 500,
  minPasswordLength: 6,
};
