/** Roles del sistema; esta app admite `TEACHER` y `STUDENT`. */
export type Role = 'ADMIN' | 'ACADEMIC' | 'TEACHER' | 'STUDENT';

/** Usuario autenticado según `/auth/me`. */
export type User = {
  id: string;
  email: string;
  role: Role;
  profile?: { id: string; firstName: string; lastName: string };
};

export type LoginCredentials = { email: string; password: string };
export type LoginResponse = { accessToken: string; user: User };