import {
  USER_NAME_MAX,
  USER_NAME_MIN,
  USER_PASSWORD_MAX,
  USER_PASSWORD_MIN,
  type UserProfileInput,
} from './adminTypes';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Deixa os dados como a API os salva. */
export function normalizeProfile(input: UserProfileInput): UserProfileInput {
  return {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
  };
}

export function validateProfile({ name, email }: UserProfileInput) {
  if (name.length < USER_NAME_MIN) {
    return `Informe o nome com pelo menos ${USER_NAME_MIN} caracteres.`;
  }
  if (name.length > USER_NAME_MAX) {
    return `O nome deve ter no máximo ${USER_NAME_MAX} caracteres.`;
  }
  if (!EMAIL_PATTERN.test(email)) return 'Informe um e-mail válido.';
  return null;
}

export function validatePassword(password: string) {
  if (password.length < USER_PASSWORD_MIN) {
    return `A senha deve ter pelo menos ${USER_PASSWORD_MIN} caracteres.`;
  }
  if (password.length > USER_PASSWORD_MAX) {
    return `A senha deve ter no máximo ${USER_PASSWORD_MAX} caracteres.`;
  }
  return null;
}
