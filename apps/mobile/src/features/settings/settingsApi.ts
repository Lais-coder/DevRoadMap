import type { AppearanceSettings } from '../../theme/themeCatalog';
import type { Api } from '../auth/useApi';

/** Sem `savedAt`, a conta nunca salvou a aparência e os valores são o padrão. */
export interface AccountSettings extends Partial<AppearanceSettings> {
  savedAt?: string;
}

export function fetchAccountSettings(api: Api) {
  return api<AccountSettings>('/settings');
}

export function saveAccountSettings(api: Api, settings: AppearanceSettings) {
  return api<AccountSettings>('/settings', { method: 'PUT', body: settings });
}
