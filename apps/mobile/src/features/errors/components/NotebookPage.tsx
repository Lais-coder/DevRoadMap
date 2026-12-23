import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../../components/AppText';
import { FadeInView } from '../../../components/FadeInView';
import { useTheme } from '../../../theme/ThemeProvider';
import { useErrors } from '../ErrorsProvider';
import { ActionButton, Card } from './ErrorUi';

/** Estrutura das telas do caderno: cabeçalho, carregamento e erro. */
export function NotebookPage({
  title,
  subtitle,
  icon: Icon,
  action,
  modals,
  children,
}: React.PropsWithChildren<{
  title: string;
  subtitle: string;
  icon: LucideIcon;
  action?: React.ReactNode;
  modals?: React.ReactNode;
}>) {
  const { colors } = useTheme();
  const { isLoading, loadError, reload } = useErrors();

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <FadeInView fill offsetY={8} duration={240}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-4 py-5 md:px-7 md:py-6"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mx-auto w-full max-w-[1280px] gap-5">
            <View className="flex-row flex-wrap items-center justify-between gap-4">
              <View className="min-w-[240px] flex-1 flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-dev-primary/15">
                  <Icon color={colors.primaryLight} size={19} />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="text-2xl text-dev-text">
                    {title}
                  </Text>
                  <Text className="text-sm text-dev-textSecondary">
                    {subtitle}
                  </Text>
                </View>
              </View>
              {action}
            </View>
            {isLoading ? (
              <View className="items-center py-16">
                <ActivityIndicator color={colors.primaryLight} size="large" />
              </View>
            ) : loadError ? (
              <Card>
                <Text className="text-center text-sm text-dev-danger">
                  {loadError}
                </Text>
                <ActionButton
                  label="Tentar novamente"
                  variant="secondary"
                  onPress={() => void reload()}
                />
              </Card>
            ) : (
              children
            )}
          </View>
        </ScrollView>
      </FadeInView>
      {modals}
    </SafeAreaView>
  );
}
