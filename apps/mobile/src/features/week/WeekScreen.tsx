import { Plus, RotateCw } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../components/AppText';
import { useTheme } from '../../theme/ThemeProvider';
import { groupTasksByDate } from '../calendar/calendarUtils';
import { useSubjects } from '../subjects/SubjectsProvider';
import { useTasks } from '../tasks/TasksProvider';
import { getDateKey } from '../tasks/taskTypes';
import { belongsToTrack, type StudyTrack } from '../tracks/trackTypes';
import { AgendaPanel } from './components/AgendaPanel';
import { MonthCard } from './components/MonthCard';
import { NextUpCard } from './components/NextUpCard';
import { TrackFilter } from './components/TrackFilter';
import { useAccentBlock } from './components/useAccentBlock';
import { useTaskActions } from './useTaskActions';

export function WeekScreen() {
  const { colors } = useTheme();
  const accent = useAccentBlock();
  const { width } = useWindowDimensions();
  // Abaixo disso, a coluna lateral desce para o fim da página.
  const isWide = width >= 1100;
  const { subjects } = useSubjects();
  const {
    tasks: allTasks,
    isLoading,
    loadError,
    reload,
  } = useTasks();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [track, setTrack] = useState<StudyTrack | null>(null);

  const selectedDateKey = getDateKey(selectedDate);
  const tasks = useMemo(
    () =>
      track
        ? allTasks.filter((task) => belongsToTrack(task, track, subjects))
        : allTasks,
    [allTasks, subjects, track],
  );
  const tasksByDate = useMemo(() => groupTasksByDate(tasks), [tasks]);
  const actions = useTaskActions({ selectedDate, track: track ?? undefined });

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-5 px-4 pb-[100px] pt-5 md:mx-auto md:w-full md:max-w-[1280px] md:px-8 md:pt-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row flex-wrap items-center justify-between gap-3">
          <Text
            accessibilityRole="header"
            className="text-[32px] leading-[42px] -tracking-[1px] text-dev-text md:text-[40px] md:leading-[52px]"
          >
            Agenda
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={actions.openCreateForm}
            disabled={isLoading || Boolean(loadError)}
            className={`min-h-11 flex-row items-center justify-center gap-2 rounded-full px-5 active:opacity-80 disabled:opacity-50 ${accent.box}`}
          >
            <Plus color={accent.icon} size={17} />
            <Text className={`text-sm ${accent.text}`}>
              Nova atividade
            </Text>
          </Pressable>
        </View>

        {loadError ? (
          <View className="gap-3 rounded-2xl border border-dev-danger/40 bg-dev-surface p-4">
            <Text accessibilityRole="alert" className="text-sm text-dev-danger">
              Não foi possível carregar suas atividades: {loadError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void reload()}
              className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-dev-secondary"
            >
              <RotateCw color={colors.primaryLight} size={17} />
              <Text className="text-dev-text">Tentar novamente</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <TrackFilter value={track} onChange={setTrack} />
            <View className={isWide ? 'flex-row items-start gap-4' : 'gap-4'}>
              <View className={isWide ? 'min-w-0 flex-1' : ''}>
                <AgendaPanel
                  tasksByDate={tasksByDate}
                  selectedDate={selectedDate}
                  isLoading={isLoading}
                  actions={actions}
                  onSelectDate={setSelectedDate}
                />
              </View>
              <View className={isWide ? 'w-[300px] gap-4' : 'gap-4'}>
                {isLoading ? null : (
                  <NextUpCard
                    tasks={tasks}
                    onOpenTask={actions.openTask}
                  />
                )}
                <MonthCard
                  key={selectedDateKey.slice(0, 7)}
                  selectedDate={selectedDate}
                  tasksByDate={tasksByDate}
                  onSelectDate={setSelectedDate}
                />
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {actions.modals}
    </SafeAreaView>
  );
}
