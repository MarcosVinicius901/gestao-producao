import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { PasswordChangedScreen } from '../screens/auth/PasswordChangedScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { TermsScreen } from '../screens/auth/TermsScreen';
import { ProfileSetupScreen } from '../screens/auth/ProfileSetupScreen';
import { AllSetScreen } from '../screens/auth/AllSetScreen';
import { useAuth } from '../contexts/AuthContext';

const Stack = createNativeStackNavigator();
const options = { headerShown: false, animation: 'slide_from_right' };

/** Telas antes de entrar: boas-vindas, entrar, criar conta, recuperar senha. */
export function AuthNavigator() {
  const { onboardingSeen } = useAuth();
  return (
    <Stack.Navigator initialRouteName={onboardingSeen ? 'Login' : 'Onboarding'} screenOptions={options}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="PasswordChanged" component={PasswordChangedScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
    </Stack.Navigator>
  );
}

/** Logo depois de criar a conta: "Conte sobre você" e "Tudo pronto". */
export function SetupNavigator() {
  return (
    <Stack.Navigator screenOptions={options}>
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="AllSet" component={AllSetScreen} options={{ gestureEnabled: false }} />
    </Stack.Navigator>
  );
}
