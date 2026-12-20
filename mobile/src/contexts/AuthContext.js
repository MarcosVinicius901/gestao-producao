import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { onUnauthorized } from '../services/api';
import { countPending, syncNow } from '../sync';

const AuthContext = createContext(null);

/**
 * status: 'loading' | 'signedOut' | 'needsSetup' | 'signedIn'
 */
export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);
  const [onboardingSeen, setOnboardingSeen] = useState(true);
  const [pendingRoute, setPendingRoute] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const seen = await profileService.isOnboardingSeen();
      const session = await authService.restore();
      if (!active) return;
      setOnboardingSeen(seen);
      if (session) {
        setUser(session.user);
        setStatus(session.setupDone ? 'signedIn' : 'needsSetup');
      } else {
        setStatus('signedOut');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const finishSession = useCallback(({ user: nextUser, setupDone }) => {
    setUser(nextUser);
    setOnboardingSeen(true);
    setStatus(setupDone ? 'signedIn' : 'needsSetup');
  }, []);

  const signIn = useCallback(async (login, password) => finishSession(await authService.login(login, password)), [finishSession]);
  const signUp = useCallback(async (data) => finishSession(await authService.register(data)), [finishSession]);

  // Salva "Conte sobre você" sem sair da sequência de telas de cadastro.
  const saveSetup = useCallback(async (fields) => {
    setUser(await authService.saveSetupProfile(fields));
  }, []);

  // "Tudo pronto": entra no app; routeName abre uma tela logo depois (ex.: ProductForm).
  const finishSetup = useCallback(async (routeName = null) => {
    await authService.skipSetup();
    setPendingRoute(routeName);
    setStatus('signedIn');
  }, []);

  const reloadUser = useCallback(async () => setUser(await profileService.get()), []);

  const updateProfile = useCallback(async (fields) => {
    const next = await profileService.update(fields);
    setUser(next);
    return next;
  }, []);

  const markOnboardingSeen = useCallback(async () => {
    await profileService.setOnboardingSeen();
    setOnboardingSeen(true);
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setStatus('signedOut');
  }, []);

  const deleteAccount = useCallback(async () => {
    await authService.deleteAccount();
    setUser(null);
    setStatus('signedOut');
  }, []);

  // Sessão vencida no servidor: sai da conta (só depois de tentar enviar o que falta).
  useEffect(() => {
    onUnauthorized(async () => {
      await signOut();
    });
  }, [signOut]);

  const value = useMemo(
    () => ({
      status, user, onboardingSeen, pendingRoute, setPendingRoute, signIn, signUp, signOut, saveSetup, finishSetup,
      reloadUser, updateProfile, markOnboardingSeen, deleteAccount, countPending, syncNow,
    }),
    [status, user, onboardingSeen, pendingRoute, setPendingRoute, signIn, signUp, signOut, saveSetup, finishSetup, reloadUser, updateProfile, markOnboardingSeen, deleteAccount],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
