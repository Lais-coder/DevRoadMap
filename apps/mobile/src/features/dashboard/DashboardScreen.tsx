import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '../../components/ScreenHeader';
import { WeekSelector } from '../../components/WeekSelector';
import { useTheme } from '../../theme/ThemeProvider';
import { QuestionQueue } from '../errors/components/QuestionQueue';
import { useErrors } from '../errors/ErrorsProvider';
import { StudiesImportCard } from '../import/StudiesImportCard';
import { useTasks } from '../tasks/TasksProvider';

import { ProgressCard } from './components/ProgressCard';
import { SystemOverviewCards } from './components/SystemOverviewCards';
import { TodayTasks } from './components/TodayTasks';
import { getDateKey } from '../tasks/taskTypes';

export function DashboardScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isWideTablet = width >= 1280;
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const { tasks, isLoading, loadError, reload } = useTasks();
  const { errors } = useErrors();
  const completedCount = tasks.filter((task) => task.completed).length;
  const selectedDateTasks = tasks.filter(
    (task) => task.date === getDateKey(selectedDate),
  );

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
        <SystemOverviewCards />
        <QuestionQueue errors={errors} />
        <View className={isWideTablet ? 'flex-row items-start gap-8' : 'gap-6'}>
          <View
            className={
              isWideTablet ? 'min-w-0 flex-[1.15] gap-6' : 'gap-6'
            }
          >
            <TodayTasks
              selectedDate={selectedDate}
              tasks={selectedDateTasks}
              isLoading={isLoading}
              onPlanPress={() => router.push('/assistant')}
              onSchedulePress={() => router.push('/week')}
            />
            <ProgressCard
              completedCount={completedCount}
              totalCount={tasks.length}
              isLoading={isLoading}
              hasLoadError={Boolean(loadError)}
            />
          </View>
          <View className={isWideTablet ? 'min-w-0 flex-1' : ''}>
            <WeekSelector
              selectedDate={selectedDate}
              tasks={tasks}
              onSelectDate={setSelectedDate}
            />
          </View>
        </View>
      </ScrollView>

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
