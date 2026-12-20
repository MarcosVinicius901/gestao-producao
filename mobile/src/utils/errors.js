export const isNetworkError = (error) =>
  Boolean(error) && (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED' || (!error.response && Boolean(error.isAxiosError)));

/** Texto amigável para mostrar à usuária. */
export const friendlyMessage = (error, fallback = 'Algo deu errado. Tente de novo em alguns minutos.') => {
  if (!error) return fallback;
  if (isNetworkError(error)) return 'Sem internet no momento. Confira o sinal e tente de novo.';
  return error.response?.data?.error?.message || error.message || fallback;
};

export const errorCode = (error) => error?.response?.data?.error?.code || null;
