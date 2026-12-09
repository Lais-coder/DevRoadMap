import { useMemo } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import type { StudyTask, StudyTaskStatus } from '../../tasks/taskTypes';

interface ActivitySummaryViewProps {
  tasks: StudyTask[];
  isLoading: boolean;
}

const STATUS_ROWS: {
  id: StudyTaskStatus;
  label: string;
  color: string;
}[] = [
  { id: 'todo', label: 'A fazer', color: '#94A3B8' },
  { id: 'doing', label: 'Fazendo', color: '#3B82F6' },
  { id: 'done', label: 'Feito', color: '#22C55E' },
];

function formatDuration(minutes: number) {
  if (minutes <= 0) return '0 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

export function ActivitySummaryView({
  tasks,
  isLoading,
}: ActivitySummaryViewProps) {
  const { colors, settings } = useTheme();
  const { subjects } = useSubjects();

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  const stats = useMemo(() => {
    const todoCount = tasks.filter((task) => task.status === 'todo').length;
    const doingCount = tasks.filter((task) => task.status === 'doing').length;
    const doneCount = tasks.filter((task) => task.status === 'done').length;
    const donePercent =
      tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

    const totalMinutes = tasks.reduce(
      (sum, task) => sum + task.durationMinutes,
      0,
    );
    const doneMinutes = tasks
      .filter((task) => task.status === 'done')
      .reduce((sum, task) => sum + task.durationMinutes, 0);

    const countsBySubject = new Map<string, number>();
    let unlinkedCount = 0;
    for (const task of tasks) {
      if (task.subjectId) {
        countsBySubject.set(
          task.subjectId,
          (countsBySubject.get(task.subjectId) ?? 0) + 1,
        );
      } else {
        unlinkedCount += 1;
      }
    }

    const subjectRows = subjects.map((subject) => ({
      id: subject.id,
      name: subject.name,
      color: subject.color,
      count: countsBySubject.get(subject.id) ?? 0,
    }));

    return {
      todoCount,
      doingCount,
      doneCount,
      donePercent,
      totalMinutes,
      doneMinutes,
      subjectRows,
      unlinkedCount,
    };
  }, [subjects, tasks]);

  if (isLoading) {
    return (
      <View
        className={`items-center gap-3 rounded-2xl border border-dev-border py-10 ${surfaceClass} ${blurClass}`}
      >
        <ActivityIndicator color={colors.primaryLight} />
        <Text className="text-sm text-dev-textSecondary">
          Carregando resumo das atividades...
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-5">
      {/* KPIs */}
      <View className="flex-row flex-wrap gap-3">
        <View
          className={`min-w-[150px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
        >
          <Text className="text-xs font-semibold text-dev-textSecondary">
            Total de atividades
          </Text>
          <Text className="text-2xl font-extrabold text-dev-text">
            {tasks.length}
          </Text>
          <Text className="text-[11px] text-dev-textSecondary">
            {tasks.length === 1 ? 'atividade registrada' : 'atividades registradas'}
          </Text>
        </View>

        <View
          className={`min-w-[150px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
        >
          <Text className="text-xs font-semibold text-dev-textSecondary">
            Concluídas
          </Text>
          <Text className="text-2xl font-extrabold text-dev-primaryLight">
            {stats.doneCount}
          </Text>
          <Text className="text-[11px] text-dev-textSecondary">
            {stats.donePercent}% do total
          </Text>
        </View>

        <View
          className={`min-w-[150px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
        >
          <Text className="text-xs font-semibold text-dev-textSecondary">
            Em andamento
          </Text>
          <Text className="text-2xl font-extrabold text-dev-text">
            {stats.doingCount}
          </Text>
          <Text className="text-[11px] text-dev-textSecondary">
            {stats.todoCount} a fazer
          </Text>
        </View>

        <View
          className={`min-w-[150px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
        >
          <Text className="text-xs font-semibold text-dev-textSecondary">
            Tempo concluído
          </Text>
          <Text className="text-2xl font-extrabold text-dev-primaryLight">
            {formatDuration(stats.doneMinutes)}
          </Text>
          <Text className="text-[11px] text-dev-textSecondary">
            de {formatDuration(stats.totalMinutes)} planejados
          </Text>
        </View>
      </View>

      {/* Distribuição por status e por disciplina */}
      <View className="gap-4 md:flex-row">
        <View
          className={`flex-1 gap-3 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
        >
          <Text className="text-sm font-bold text-dev-text">Por status</Text>
          <View className="gap-2.5">
            {STATUS_ROWS.map((row) => {
              const count =
                row.id === 'todo'
                  ? stats.todoCount
                  : row.id === 'doing'
                    ? stats.doingCount
                    : stats.doneCount;
              const pct =
                tasks.length > 0 ? Math.round((count / tasks.length) * 100) : 0;

              return (
                <View key={row.id} className="gap-1">
                  <View className="flex-row justify-between">
                    <View className="flex-row items-center gap-2">
                      <View
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: row.color }}
                      />
                      <Text className="text-xs font-medium text-dev-text">
                        {row.label}
                      </Text>
                    </View>
                    <Text className="text-xs text-dev-textSecondary">
                      {count} ({pct}%)
                    </Text>
                  </View>
                  <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                    <View
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: row.color }}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View
          className={`flex-1 gap-3 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
        >
          <Text className="text-sm font-bold text-dev-text">
            Por disciplina
          </Text>
          {stats.subjectRows.length === 0 && stats.unlinkedCount === 0 ? (
            <Text className="text-xs text-dev-textSecondary">
              Nenhuma atividade cadastrada ainda.
            </Text>
          ) : (
            <View className="gap-2.5">
              {stats.subjectRows.map((subject) => {
                const pct =
                  tasks.length > 0
                    ? Math.round((subject.count / tasks.length) * 100)
                    : 0;
                return (
                  <View key={subject.id} className="gap-1">
                    <View className="flex-row justify-between">
                      <View className="flex-row items-center gap-2">
                        <View
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: subject.color }}
                        />
                        <Text
                          numberOfLines={1}
                          className="max-w-[180px] text-xs font-medium text-dev-text"
                        >
                          {subject.name}
                        </Text>
                      </View>
                      <Text className="text-xs text-dev-textSecondary">
                        {subject.count} ({pct}%)
                      </Text>
                    </View>
                    <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                      <View
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: subject.color,
                        }}
                      />
                    </View>
                  </View>
                );
              })}

              {stats.unlinkedCount > 0 ? (
                <View className="gap-1">
                  <View className="flex-row justify-between">
                    <View className="flex-row items-center gap-2">
                      <View className="h-2.5 w-2.5 rounded-full bg-dev-textSecondary" />
                      <Text className="text-xs font-medium text-dev-text">
                        Sem disciplina
                      </Text>
                    </View>
                    <Text className="text-xs text-dev-textSecondary">
                      {stats.unlinkedCount} (
                      {tasks.length > 0
                        ? Math.round((stats.unlinkedCount / tasks.length) * 100)
                        : 0}
                      %)
                    </Text>
                  </View>
                  <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                    <View
                      className="h-full rounded-full bg-dev-textSecondary"
                      style={{
                        width: `${
                          tasks.length > 0
                            ? Math.round(
                                (stats.unlinkedCount / tasks.length) * 100,
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </View>
                </View>
              ) : null}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
