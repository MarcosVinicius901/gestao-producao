import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { syncNow, countPending, onDataChanged } from '../sync';
import { settingsRepository } from '../repositories/settingsRepository';
import { APP } from '../config/app';
import { useAuth } from './AuthContext';

const SyncContext = createContext(null);

export function SyncProvider({ children }) {
  const { status } = useAuth();
  const [dataVersion, setDataVersion] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [pending, setPending] = useState(0);
  const [lastSync, setLastSync] = useState(null);
  const [lastStatus, setLastStatus] = useState(null);
  const debounce = useRef(null);
  const signedIn = status === 'signedIn';

  const refreshPending = useCallback(async () => {
    setPending(await countPending());
    setLastSync(await settingsRepository.get('last_sync', null));
  }, []);

  const runSync = useCallback(async () => {
    if (!signedIn) return { status: 'skipped' };
    setSyncing(true);
    const result = await syncNow();
    setLastStatus(result.status);
    setSyncing(false);
    await refreshPending();
    if (result.changed) setDataVersion((v) => v + 1);
    return result;
  }, [signedIn, refreshPending]);

  // Qualquer gravação local: atualiza as telas e agenda o envio.
  useEffect(() => {
    return onDataChanged(() => {
      setDataVersion((v) => v + 1);
      refreshPending();
      clearTimeout(debounce.current);
      debounce.current = setTimeout(runSync, APP.syncDebounceMs);
    });
  }, [runSync, refreshPending]);

  // Ao entrar, ao voltar ao app, ao voltar a internet e de tempos em tempos.
  useEffect(() => {
    if (!signedIn) return undefined;
    runSync();
    const appSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') runSync();
    });
    const netSub = NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable !== false) runSync();
    });
    const interval = setInterval(runSync, APP.syncIntervalMs);
    return () => {
      appSub.remove();
      netSub();
      clearInterval(interval);
    };
  }, [signedIn, runSync]);

  const value = useMemo(
    () => ({ dataVersion, syncing, pending, lastSync, lastStatus, syncNow: runSync, refreshPending }),
    [dataVersion, syncing, pending, lastSync, lastStatus, runSync, refreshPending],
  );
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export const useSync = () => useContext(SyncContext);
