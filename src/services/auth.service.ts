import { apiRequest } from './api.client';
import { LoginCredentials, LoginResponse, User } from '@/types/auth';

/** `POST /auth/login` — devuelve el token de acceso y el usuario. */
export const login = (credentials: LoginCredentials) =>
  apiRequest<LoginResponse>('/auth/login', { method: 'POST', body: credentials });

/** `GET /auth/me` — usuario dueño del token (sirve para restaurar la sesión). */
export const getMe = (token: string) =>
  apiRequest<User>('/auth/me', { token });