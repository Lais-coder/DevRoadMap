import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

/**
 * Imagem que a pessoa escolhe para o topo do menu. Fica só neste aparelho,
 * separada por conta: não vai para a API nem para o código.
 */
const getKey = (userId: string) => `@devroadmap/menu-image/v1/${userId}`;

/** Por enquanto só na web, que é como o app instalado funciona. */
export const canChooseMenuImage = Platform.OS === 'web';

const MAX_SIDE = 320;
/** O GIF é guardado inteiro, para não perder o movimento. */
const MAX_GIF_BYTES = 1_500_000;

let current: { userId: string; uri: string | null } | null = null;
const listeners = new Set<() => void>();

function publish(userId: string, uri: string | null) {
  current = { userId, uri };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMenuImage(userId: string | undefined): string | null {
  const stored = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );

  useEffect(() => {
    if (!canChooseMenuImage || !userId || current?.userId === userId) return;
    AsyncStorage.getItem(getKey(userId))
      .catch(() => null)
      .then((uri) => {
        if (current?.userId !== userId) publish(userId, uri);
      });
  }, [userId]);

  return stored && stored.userId === userId ? stored.uri : null;
}

export async function saveMenuImage(userId: string, uri: string | null) {
  if (uri) await AsyncStorage.setItem(getKey(userId), uri);
  else await AsyncStorage.removeItem(getKey(userId));
  publish(userId, uri);
}

function pickFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/gif';
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/png');
}

/** Abre a escolha de arquivo. Devolve `null` se a pessoa desistir. */
export async function chooseMenuImage(): Promise<string | null> {
  const file = await pickFile();
  if (!file) return null;
  if (file.type === 'image/gif') {
    if (file.size > MAX_GIF_BYTES) {
      throw new Error('Esse GIF é grande demais. Escolha um de até 1,5 MB.');
    }
    return readAsDataUrl(file);
  }
  try {
    return await shrink(file);
  } catch {
    throw new Error(
      'Não foi possível abrir essa imagem. Use um arquivo PNG, JPG, WebP ou GIF.',
    );
  }
}
