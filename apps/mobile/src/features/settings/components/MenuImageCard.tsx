import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { BrandMark } from '../../../components/Brand';
import {
  chooseMenuImage,
  saveMenuImage,
  useMenuImage,
} from '../../../components/menuImage';
import { useAuth } from '../../auth/AuthProvider';

export function MenuImageCard({ className }: { className: string }) {
  const { user } = useAuth();
  const uri = useMenuImage(user?.id);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const choose = async () => {
    setError(null);
    let picked: string | null;
    try {
      picked = await chooseMenuImage();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Não foi possível abrir essa imagem.',
      );
      return;
    }
    if (picked) await save(picked);
  };

  const save = async (next: string | null) => {
    setError(null);
    try {
      await saveMenuImage(user.id, next);
    } catch {
      setError('Não foi possível salvar a imagem neste aparelho.');
    }
  };

  return (
    <View className="gap-3">
      <Text className="text-[11px] tracking-[1px] text-dev-textSecondary">
        IMAGEM DO MENU
      </Text>
      <View className={className}>
        <View className="flex-row flex-wrap items-center gap-4">
          <View className="h-16 w-16 items-center justify-center rounded-xl bg-dev-secondary">
            {uri ? (
              <Image
                source={{ uri }}
                accessibilityLabel="Imagem escolhida"
                resizeMode="contain"
                style={{ width: 56, height: 56 }}
              />
            ) : (
              <BrandMark size={28} />
            )}
          </View>
          <View className="min-w-[200px] flex-1 gap-0.5">
            <Text className="text-sm text-dev-text">
              Trocar a logo do menu por uma imagem sua
            </Text>
            <Text className="text-xs text-dev-textSecondary">
              PNG com fundo transparente ou GIF. Fica só neste aparelho.
            </Text>
          </View>
          <View className="flex-row gap-2">
            <Pressable
              accessibilityRole="button"
              onPress={() => void choose()}
              className="min-h-9 items-center justify-center rounded-xl border border-dev-primary bg-dev-primary/20 px-3.5 active:opacity-80"
            >
              <Text className="text-xs text-dev-primaryLight">
                Escolher imagem
              </Text>
            </Pressable>
            {uri ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => void save(null)}
                className="min-h-9 items-center justify-center rounded-xl border border-dev-border bg-dev-background px-3.5 active:opacity-80"
              >
                <Text className="text-xs text-dev-textSecondary">
                  Voltar à logo
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
        {error ? (
          <Text accessibilityRole="alert" className="text-xs text-dev-danger">
            {error}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
