import * as bcrypt from 'bcryptjs';

const BCRYPT_SALT_ROUNDS = 12;

export const ACCOUNT_DISABLED_MESSAGE =
  'Sua conta está desativada. Procure o administrador.';

/** Hash de uma senha aleatória descartada; nenhuma senha conhecida confere. */
export const UNKNOWN_USER_HASH =
  '$2a$12$2sAdzlqn4jeMrBOaGwAsOuwgPnXCFtBwjgKbVbjjUefKPMJqk.xma';

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

export function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}
