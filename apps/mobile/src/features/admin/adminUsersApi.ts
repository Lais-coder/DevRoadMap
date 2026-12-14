import { apiRequest } from '../../services/api/apiClient';
import type { ManagedUser, NewUserInput } from './adminTypes';

export function listUsers(token: string) {
  return apiRequest<ManagedUser[]>('/admin/users', { token });
}

export function createUser(token: string, input: NewUserInput) {
  return apiRequest<ManagedUser>('/admin/users', {
    method: 'POST',
    token,
    body: input,
  });
}
