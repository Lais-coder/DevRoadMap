import type { UserRole } from '../auth/authTypes';

/** Usuário como a API devolve em /api/admin/users (nunca inclui senha). */
export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfileInput {
  name: string;
  email: string;
}

export interface NewUserInput extends UserProfileInput {
  password: string;
}

// Mesmos limites do CreateUserDto da API.
export const USER_NAME_MIN = 2;
export const USER_NAME_MAX = 100;
export const USER_EMAIL_MAX = 160;
export const USER_PASSWORD_MIN = 8;
export const USER_PASSWORD_MAX = 128;
