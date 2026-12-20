import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { environment } from '../config/environment';

const TOKEN_KEY = 'gp_token';

let token = null;
let unauthorizedHandler = null;

export const api = axios.create({
  baseURL: environment.apiUrl,
  timeout: environment.requestTimeoutMs,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    // Sessão vencida (não vale para telas de login, que usam skipAuthRedirect)
    if (status === 401 && token && !error.config?.skipAuthRedirect && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  },
);

export const onUnauthorized = (handler) => {
  unauthorizedHandler = handler;
};

export const tokenStorage = {
  async load() {
    token = await SecureStore.getItemAsync(TOKEN_KEY);
    return token;
  },
  async save(value) {
    token = value;
    await SecureStore.setItemAsync(TOKEN_KEY, value);
  },
  async clear() {
    token = null;
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  },
  current: () => token,
};

export const publicRequest = { skipAuthRedirect: true };
