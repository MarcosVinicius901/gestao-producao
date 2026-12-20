import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useSync } from '../contexts/SyncContext';

/**
 * Lê dados do banco local e recarrega quando a tela ganha foco
 * ou quando algum dado muda (inclusive vindo da sincronização).
 */
export const useQuery = (fetcher, deps = []) => {
  const { dataVersion } = useSync();
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async () => {
    try {
      const data = await fetcherRef.current();
      if (mounted.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (mounted.current) setState((s) => ({ ...s, loading: false, error }));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      run();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [run, dataVersion, ...deps]),
  );

  return { ...state, reload: run };
};
