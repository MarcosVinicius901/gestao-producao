import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './sync';
const TOKEN_KEY = 'gestao_token';
export const getToken = () => AsyncStorage.getItem(TOKEN_KEY);
export const saveToken = (token: string) => AsyncStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => AsyncStorage.removeItem(TOKEN_KEY);
export async function login(identifier: string, password: string) {
  const r = await fetch(`${API_URL}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({identifier,password}) });
  const data = await r.json(); if (!r.ok) throw new Error(data.message || 'Não foi possível entrar');
  await saveToken(data.token); return data.user;
}
export async function register(name: string, identifier: string, password: string) {
  const r = await fetch(`${API_URL}/auth/register`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name,identifier,password}) });
  const data = await r.json(); if (!r.ok) throw new Error(data.message || 'Não foi possível criar a conta');
  await saveToken(data.token); return data.user;
}
