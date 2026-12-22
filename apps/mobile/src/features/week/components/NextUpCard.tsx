import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { getDateKey, type StudyTask } from '../../tasks/taskTypes';
import {
  formatDuration,
  formatNextLabel,
  formatRelativeDay,
  getTaskStart,
  getUpcomingTasks,
} from '../agendaUtils';

const FOLLOWING_COUNT = 3;

/** A atividade em andamento ou a próxima, e as que vêm depois. */
export function NextUpCard({
  tasks,
  onOpenTask,
}: {
  tasks: StudyTask[];
  onOpenTask: (task: StudyTask) => void;
}) {
  const { effectiveMode } = useTheme();
  const { subjects } = useSubjects();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(interval);
  }, []);

  // Escuro nos dois modos; no tema escuro, um tom acima do fundo.
  const isLight = effectiveMode === 'light';
  const box = isLight ? 'bg-dev-text' : 'bg-dev-secondary';
  const text = isLight ? 'text-dev-background' : 'text-dev-text';
  const muted = isLight ? 'text-dev-background/70' : 'text-dev-textSecondary';
  const divider = isLight ? 'bg-dev-background/20' : 'bg-dev-border';

  const [next, ...others] = getUpcomingTasks(tasks, now);
  if (!next) {
    return (
      <View className={`items-center gap-1 rounded-[28px] px-5 py-8 ${box}`}>
        <Text className={`text-base ${text}`}>Nada a seguir</Text>
        <Text className={`text-center text-[13px] ${muted}`}>
          Suas próximas atividades aparecem aqui.
        </Text>
      </View>
    );
  }

  const subject = subjects.find((item) => item.id === next.subjectId);
  const following = others.slice(0, FOLLOWING_COUNT);
  return (
    <View className={`gap-4 rounded-[28px] p-5 ${box}`}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${formatNextLabel(next, now)}: ${next.title}, ${next.startTime}`}
        onPress={() => onOpenTask(next)}
        className="items-center gap-1 active:opacity-80"
      >
        <Text className={`text-sm ${muted}`}>{formatNextLabel(next, now)}</Text>
        <Text className={`text-[44px] leading-[54px] -tracking-[1px] ${text}`}>
          {next.startTime}
        </Text>
        <Text
          numberOfLines={2}
          className={`text-center text-base ${text}`}
        >
          {next.title}
        </Text>
        <Text className={`text-center text-sm ${muted}`}>
          {[subject?.name, formatDuration(next.durationMinutes)]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </Pressable>

      {following.length > 0 ? (
        <>
          <View className={`h-px ${divider}`} />
          <View className="gap-1">
            {following.map((task) => {
              const start = getTaskStart(task);
              const isToday = getDateKey(start) === getDateKey(now);
              return (
                <Pressable
                  key={task.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver ${task.title}, ${formatRelativeDay(start, now)} às ${task.startTime}`}
                  onPress={() => onOpenTask(task)}
                  className="min-h-9 flex-row items-center gap-3 active:opacity-80"
                >
                  <Text className={`w-11 text-sm ${muted}`}>
                    {task.startTime}
                  </Text>
                  <View className="min-w-0 flex-1">
                    <Text numberOfLines={1} className={`text-sm ${text}`}>
                      {task.title}
                    </Text>
                    {isToday ? null : (
                      <Text className={`text-xs ${muted}`}>
                        {formatRelativeDay(start, now)}
                      </Text>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
    </View>
  );
}
