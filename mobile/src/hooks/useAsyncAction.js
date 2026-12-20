import { useCallback, useState } from 'react';
import { friendlyMessage } from '../utils/errors';

/** Roda uma ação assíncrona controlando "carregando" e erro. */
export const useAsyncAction = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async (action) => {
    setLoading(true);
    setError(null);
    try {
      return await action();
    } catch (e) {
      setError({ message: friendlyMessage(e), raw: e });
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  return { run, loading, error, setError };
};
