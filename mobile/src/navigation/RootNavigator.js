import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { AuthNavigator, SetupNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

export function RootNavigator() {
  const { status } = useAuth();
  const c = useTheme().colors;
  const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: c.background, card: c.surface, text: c.text, primary: c.primary } };

  return (
    <NavigationContainer theme={navTheme} key={status}>
      {status === 'signedIn' ? <MainNavigator /> : status === 'needsSetup' ? <SetupNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
