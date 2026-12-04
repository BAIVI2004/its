import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Persistencia del token de sesión.
 * En dispositivos usa SecureStore (almacenamiento cifrado); en web, que no lo
 * soporta, usa localStorage.
 */
const KEY = 'session_token';

export async function saveToken(token: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(KEY, token);
    return;
  }
  await SecureStore.setItemAsync(KEY, token);
}

export async function getToken() {
  if (Platform.OS === 'web') return localStorage.getItem(KEY);
  return SecureStore.getItemAsync(KEY);
}

export async function deleteToken() {
  if (Platform.OS === 'web') {
    localStorage.removeItem(KEY);
    return;
  }
  await SecureStore.deleteItemAsync(KEY);
}