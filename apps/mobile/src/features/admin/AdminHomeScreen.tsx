import { Route, ShieldCheck, Users } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { FadeInView } from '../../components/FadeInView';
import { useTheme } from '../../theme/ThemeProvider';
import { AccountSignOut } from '../auth/components/AccountSignOut';

/**
 * Área do administrador. A gestão de usuários (listar, cadastrar, editar,
 * redefinir senha, ativar/desativar e excluir) entra na próxima etapa.
 */
export function AdminHomeScreen() {
  const { colors } = useTheme();

  return (
    <View className="flex-1 bg-dev-background">
      <AmbientBackdrop />
      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
        <View className="flex-row items-center gap-3 border-b border-dev-border bg-dev-surface px-5 py-4">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary">
            <Route color={colors.primaryLight} size={21} />
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-extrabold text-dev-text">
              Dev<Text className="text-dev-primaryLight">Roadmap</Text>
            </Text>
            <Text className="mt-0.5 text-[10px] font-semibold tracking-[1.2px] text-dev-textSecondary">
              ÁREA DO ADMINISTRADOR
            </Text>
          </View>
        </View>

        <ScrollView contentContainerClassName="flex-grow items-center px-5 py-8">
          <FadeInView style={{ width: '100%', maxWidth: 560 }}>
            <View className="gap-5">
              <View className="gap-4 rounded-3xl border border-dev-border bg-dev-surface p-5">
                <View className="flex-row items-center gap-3">
                  <ShieldCheck color={colors.primaryLight} size={22} />
                  <Text className="flex-1 text-lg font-bold text-dev-text">
                    Bem-vindo, administrador
                  </Text>
                </View>
                <Text className="text-sm leading-5 text-dev-textSecondary">
                  Esta conta serve só para gerenciar os usuários do sistema e não
                  tem acesso às telas de estudo.
                </Text>
                <View className="flex-row items-start gap-3 rounded-2xl bg-dev-secondary/60 px-4 py-3">
                  <Users color={colors.textSecondary} size={18} />
                  <Text className="flex-1 text-sm text-dev-textSecondary">
                    A gestão de usuários (cadastrar, editar, redefinir senha,
                    ativar/desativar e excluir) estará disponível em breve.
                  </Text>
                </View>
              </View>

              <View className="rounded-3xl border border-dev-border bg-dev-surface p-4">
                <AccountSignOut />
              </View>
            </View>
          </FadeInView>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
