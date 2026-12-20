import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, OpenSans_400Regular, OpenSans_600SemiBold, OpenSans_700Bold } from '@expo-google-fonts/open-sans';
import * as ExpoSplash from 'expo-splash-screen';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { NetworkProvider } from './contexts/NetworkContext';
import { SyncProvider } from './contexts/SyncContext';
import { ToastProvider } from './contexts/ToastContext';
import { RootNavigator } from './navigation';
import { SplashScreen } from './screens/auth/SplashScreen';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { APP } from './config/app';

ExpoSplash.preventAutoHideAsync().catch(() => {});

/** Mostra a abertura (logo) por 2 segundos e depois as telas. */
function Gate() {
  const { status } = useAuth();
  const [minTimePassed, setMinTimePassed] = useState(false);

  useEffect(() => {
    ExpoSplash.hideAsync().catch(() => {});
    const timer = setTimeout(() => setMinTimePassed(true), APP.splashDurationMs);
    return () => clearTimeout(timer);
  }, []);

  if (status === 'loading' || !minTimePassed) return <SplashScreen />;
  return <RootNavigator />;
}

export default function App() {
  const [fontsLoaded] = useFonts({ OpenSans_400Regular, OpenSans_600SemiBold, OpenSans_700Bold });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <NetworkProvider>
          <AuthProvider>
            <SyncProvider>
              <ToastProvider>
                <ErrorBoundary>
                  <StatusBar style="dark" />
                  <Gate />
                </ErrorBoundary>
              </ToastProvider>
            </SyncProvider>
          </AuthProvider>
        </NetworkProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
