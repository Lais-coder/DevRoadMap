import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../components/AppText';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useTheme } from '../../theme/ThemeProvider';
import { groupTasksByDate } from '../calendar/calendarUtils';
import { QuestionQueue } from '../errors/components/QuestionQueue';
import { useErrors } from '../errors/ErrorsProvider';
import { StudiesImportCard } from '../import/StudiesImportCard';
import { useTasks } from '../tasks/TasksProvider';
import { AgendaPanel } from '../week/components/AgendaPanel';
import { useTaskActions } from '../week/useTaskActions';

import { ProgressCard } from './components/ProgressCard';
import { SystemOverviewCards } from './components/SystemOverviewCards';

export function DashboardScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isWideTablet = width >= 1280;
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const { tasks, isLoading, loadError, reload } = useTasks();
  const { errors } = useErrors();
  const completedCount = tasks.filter((task) => task.completed).length;
  const tasksByDate = useMemo(() => groupTasksByDate(tasks), [tasks]);
  const actions = useTaskActions({ selectedDate });

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-6 px-5 pb-[92px] pt-3 md:mx-auto md:w-full md:max-w-[1200px] md:px-8 md:pt-8"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader />
        {loadError && (
          <Pressable
            accessibilityRole="button"
            onPress={() => void reload()}
            className="rounded-2xl border border-dev-danger/40 bg-dev-surface px-4 py-3"
          >
            <Text className="text-sm text-dev-danger">
              Não foi possível carregar as atividades. Toque para tentar
              novamente.
            </Text>
          </Pressable>
        )}
        <StudiesImportCard />
        <View className={isWideTablet ? 'flex-row items-start gap-6' : 'gap-6'}>
          <View className={isWideTablet ? 'min-w-0 flex-1' : ''}>
            <AgendaPanel
              tasksByDate={tasksByDate}
              selectedDate={selectedDate}
              isLoading={isLoading}
              actions={actions}
              onSelectDate={setSelectedDate}
              onOpenAgenda={() => router.push('/week')}
            />
          </View>
          <View className={isWideTablet ? 'w-[340px]' : ''}>
            <ProgressCard
              completedCount={completedCount}
              totalCount={tasks.length}
              isLoading={isLoading}
              hasLoadError={Boolean(loadError)}
            />
          </View>
        </View>
        <SystemOverviewCards />
        <QuestionQueue errors={errors} />
      </ScrollView>
      {actions.modals}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Abrir assistente"
        onPress={() => router.push('/assistant')}
        className="absolute bottom-[18px] right-5 h-[54px] w-[54px] items-center justify-center rounded-[20px] border border-dev-primaryLight bg-dev-primary active:opacity-80"
        style={{
          shadowColor: colors.primary,
          shadowOpacity: 0.3,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 5 },
          elevation: 8,
        }}
      >
        <Sparkles color={colors.onPrimary} size={22} />
      </Pressable>
    </SafeAreaView>
  );
}
