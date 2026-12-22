import type { Api } from '../auth/useApi';
import type {
  ManagedUser,
  NewUserInput,
  UserProfileInput,
} from './adminTypes';

export function listUsers(api: Api) {
  return api<ManagedUser[]>('/admin/users');
}

export function createUser(api: Api, input: NewUserInput) {
  return api<ManagedUser>('/admin/users', { method: 'POST', body: input });
}

export function updateUser(api: Api, id: string, input: UserProfileInput) {
  return api<ManagedUser>(`/admin/users/${id}`, {
    method: 'PATCH',
    body: input,
  });
}

export function resetUserPassword(api: Api, id: string, password: string) {
  return api<unknown>(`/admin/users/${id}/password`, {
    method: 'PATCH',
    body: { password },
  });
}

export function setUserStatus(api: Api, id: string, isActive: boolean) {
  return api<ManagedUser>(`/admin/users/${id}/status`, {
    method: 'PATCH',
    body: { isActive },
  });
}

/** Apaga também todos os dados de estudo da pessoa. */
export function deleteUser(api: Api, id: string) {
  return api<unknown>(`/admin/users/${id}`, { method: 'DELETE' });
}
