import Constants from 'expo-constants';

const fromExtra = Constants.expoConfig?.extra?.apiUrl;

export const environment = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL || fromExtra || 'http://10.0.2.2:3333/api',
  requestTimeoutMs: 20000,
};
