// Mantenha igual ao enum `UserRole` de apps/api/prisma/schema.prisma.
export type UserRole = 'admin' | 'user';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
