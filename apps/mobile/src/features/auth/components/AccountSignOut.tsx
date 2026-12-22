import { LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { useAuth } from '../AuthProvider';

interface AccountSignOutProps {
  /** Só o ícone (barra lateral recolhida). */
  compact?: boolean;
}

/** Mostra quem está logado e o botão "Sair". */
export function AccountSignOut({ compact = false }: AccountSignOutProps) {
  const { colors } = useTheme();
  const { user, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    // Ao sair, o Stack.Protected leva para o login e esta tela é desmontada.
    await signOut();
  }

  const icon = isSigningOut ? (
    <ActivityIndicator color={colors.danger} size="small" />
  ) : (
    <LogOut color={colors.danger} size={17} />
  );

  if (compact) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sair do sistema"
        accessibilityState={{ busy: isSigningOut }}
        disabled={isSigningOut}
        onPress={() => void handleSignOut()}
        className="h-9 w-9 items-center justify-center rounded-xl bg-dev-secondary active:opacity-75"
      >
        {icon}
      </Pressable>
    );
  }

  return (
    <View className="flex-row items-center gap-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-dev-primary/25">
        <Text className="text-sm text-dev-primaryLight">
          {user?.name.trim().charAt(0).toUpperCase() ?? '?'}
        </Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-[13px] text-dev-text">
          {user?.name}
        </Text>
        <Text numberOfLines={1} className="text-[11px] text-dev-textSecondary">
          {user?.email}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sair do sistema"
        accessibilityState={{ busy: isSigningOut }}
        disabled={isSigningOut}
        onPress={() => void handleSignOut()}
        className="min-h-9 flex-row items-center gap-1.5 rounded-xl border border-dev-danger/40 px-3 active:bg-dev-danger/10"
      >
        {icon}
        <Text className="text-[13px] text-dev-danger">Sair</Text>
      </Pressable>
    </View>
  );
}
