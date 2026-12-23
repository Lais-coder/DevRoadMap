import { Linking } from 'react-native';

const MAX_STUDY_LINK_LENGTH = 2048;

export function isValidStudyLink(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.length > MAX_STUDY_LINK_LENGTH
  ) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function openSafeStudyLink(url: string): Promise<void> {
  if (!isValidStudyLink(url)) {
    throw new Error(
      'Link inválido. Apenas endereços http:// ou https:// são permitidos.',
    );
  }

  await Linking.openURL(url);
}
