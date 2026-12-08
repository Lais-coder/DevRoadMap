import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useMemo } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import type { StudyTask } from '../features/tasks/taskTypes';
import { getDateKey } from '../features/tasks/taskTypes';
import { useTheme } from '../theme/ThemeProvider';

interface WeekSelectorProps {
  selectedDate: Date;
  tasks: StudyTask[];
  onSelectDate: (date: Date) => void;
  title?: string;
}

function getWeekStart(date: Date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(date.getDate() - daysSinceMonday);
  return monday;
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function getWeekRangeLabel(selectedDate: Date) {
  const start = getWeekStart(selectedDate);
  const end = addDays(start, 6);
  const formatDate = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
  });
  return `${formatDate.format(start)} – ${formatDate.format(end)}`;
}

function formatShortDuration(minutes: number) {
  if (minutes <= 0) return '0 min';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0
    ? `${hours}h`
    : `${hours}h${String(remainder).padStart(2, '0')}`;
}

function formatDuration(minutes: number) {
  if (minutes <= 0) return '0 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

export function WeekSelector({
  selectedDate,
  tasks,
  onSelectDate,
  title = 'Sua semana',
}: WeekSelectorProps) {
  const { colors, settings } = useTheme();

  const todayKey = getDateKey(new Date());
  const selectedKey = getDateKey(selectedDate);
  const isTodaySelected = selectedKey === todayKey;

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  const {
    dayStats,
    weekTotalMinutes,
    weekCompletedMinutes,
    weekTotalTasks,
    weekCompletedTasks,
    weekPercent,
    maxDayMinutes,
    peakDay,
    selectedDayStat,
  } = useMemo(() => {
    const monday = getWeekStart(selectedDate);
    const tasksByDate = new Map<string, StudyTask[]>();
    for (const task of tasks) {
      const list = tasksByDate.get(task.date) ?? [];
      list.push(task);
      tasksByDate.set(task.date, list);
    }

    const weekdayFormatter = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short',
    });
    const monthFormatter = new Intl.DateTimeFormat('pt-BR', {
      month: 'long',
    });

    const stats = Array.from({ length: 7 }, (_, index) => {
      const date = addDays(monday, index);
      const dateKey = getDateKey(date);
      const dayTasks = tasksByDate.get(dateKey) ?? [];
      const totalCount = dayTasks.length;
      const completedCount = dayTasks.filter((task) => task.completed).length;
      const totalMinutes = dayTasks.reduce(
        (sum, task) => sum + task.durationMinutes,
        0,
      );
      const completedMinutes = dayTasks
        .filter((task) => task.completed)
        .reduce((sum, task) => sum + task.durationMinutes, 0);
      const label = weekdayFormatter.format(date).replace('.', '').toUpperCase();

      return {
        date,
        dateKey,
        label,
        isSelected: dateKey === selectedKey,
        isToday: dateKey === todayKey,
        totalCount,
        completedCount,
        totalMinutes,
        completedMinutes,
        accessibilityLabel: `${label}, ${date.getDate()} de ${monthFormatter.format(date)}, ${formatDuration(totalMinutes)} planejados, ${completedCount} de ${totalCount} atividades concluídas`,
      };
    });

    const totalMins = stats.reduce((sum, day) => sum + day.totalMinutes, 0);
    const doneMins = stats.reduce((sum, day) => sum + day.completedMinutes, 0);
    const totalTasks = stats.reduce((sum, day) => sum + day.totalCount, 0);
    const doneTasks = stats.reduce((sum, day) => sum + day.completedCount, 0);
    const percent =
      totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const maxMins = Math.max(1, ...stats.map((day) => day.totalMinutes));

    let highestDay: (typeof stats)[number] | null = null;
    for (const day of stats) {
      if (
        day.totalMinutes > 0 &&
        (!highestDay || day.totalMinutes > highestDay.totalMinutes)
      ) {
        highestDay = day;
      }
    }

    const currentSelected =
      stats.find((day) => day.dateKey === selectedKey) ?? stats[0];

    return {
      dayStats: stats,
      weekTotalMinutes: totalMins,
      weekCompletedMinutes: doneMins,
      weekTotalTasks: totalTasks,
      weekCompletedTasks: doneTasks,
      weekPercent: percent,
      maxDayMinutes: maxMins,
      peakDay: highestDay,
      selectedDayStat: currentSelected,
    };
  }, [selectedDate, selectedKey, tasks, todayKey]);

  return (
    <View
      className={`gap-4 rounded-[22px] border border-dev-border p-4 md:p-5 ${surfaceClass} ${blurClass}`}
    >
      {/* Cabeçalho */}
      <View className="flex-row items-center justify-between gap-2">
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="text-[18px] font-bold text-dev-text">{title}</Text>
          <Text className="text-xs text-dev-textSecondary">
            {getWeekRangeLabel(selectedDate)}
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          {!isTodaySelected ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ir para hoje"
              onPress={() => onSelectDate(new Date())}
              className="h-9 items-center justify-center rounded-full border border-dev-border bg-dev-background px-3 active:opacity-75"
            >
              <Text className="text-xs font-semibold text-dev-primaryLight">
                Hoje
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Semana anterior"
            onPress={() => onSelectDate(addDays(selectedDate, -7))}
            className="h-9 w-9 items-center justify-center rounded-full border border-dev-border bg-dev-background active:opacity-75"
          >
            <ChevronLeft color={colors.textSecondary} size={18} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próxima semana"
            onPress={() => onSelectDate(addDays(selectedDate, 7))}
            className="h-9 w-9 items-center justify-center rounded-full border border-dev-border bg-dev-background active:opacity-75"
          >
            <ChevronRight color={colors.textSecondary} size={18} />
          </Pressable>
        </View>
      </View>

      {/* Resumo de métricas da semana */}
      <View className="flex-row gap-2">
        <View className="min-w-0 flex-1 rounded-xl border border-dev-border bg-dev-background/80 p-2.5">
          <Text className="text-[10px] font-semibold text-dev-textSecondary">
            Semana
          </Text>
          <Text
            numberOfLines={1}
            className="mt-0.5 text-sm font-bold text-dev-text"
          >
            {formatDuration(weekTotalMinutes)}
          </Text>
          <Text
            numberOfLines={1}
            className="mt-0.5 text-[10px] text-dev-textSecondary"
          >
            {weekCompletedMinutes > 0
              ? `${formatDuration(weekCompletedMinutes)} feitos`
              : 'Planejado'}
          </Text>
        </View>

        <View className="min-w-0 flex-1 rounded-xl border border-dev-border bg-dev-background/80 p-2.5">
          <Text className="text-[10px] font-semibold text-dev-textSecondary">
            Conclusão
          </Text>
          <Text
            numberOfLines={1}
            className="mt-0.5 text-sm font-bold text-dev-primaryLight"
          >
            {weekPercent}%
          </Text>
          <Text
            numberOfLines={1}
            className="mt-0.5 text-[10px] text-dev-textSecondary"
          >
            {weekCompletedTasks}/{weekTotalTasks} feitas
          </Text>
        </View>

        <View className="min-w-0 flex-1 rounded-xl border border-dev-border bg-dev-background/80 p-2.5">
          <Text className="text-[10px] font-semibold text-dev-textSecondary">
            Dia foco
          </Text>
          <Text
            numberOfLines={1}
            className="mt-0.5 text-sm font-bold text-dev-text"
          >
            {peakDay
              ? `${peakDay.label} · ${formatShortDuration(peakDay.totalMinutes)}`
              : '—'}
          </Text>
          <Text
            numberOfLines={1}
            className="mt-0.5 text-[10px] text-dev-textSecondary"
          >
            {peakDay ? `${peakDay.totalCount} ativ.` : 'Sem estudos'}
          </Text>
        </View>
      </View>

      {/* Gráfico de barras vertical dos 7 dias */}
      <View className="flex-row items-end justify-between gap-1.5 pt-2">
        {dayStats.map((day) => {
          const plannedPct =
            day.totalMinutes > 0
              ? Math.max(14, Math.round((day.totalMinutes / maxDayMinutes) * 100))
              : 0;
          const completedWithinDayPct =
            day.totalMinutes > 0
              ? Math.round((day.completedMinutes / day.totalMinutes) * 100)
              : 0;

          return (
            <Pressable
              key={day.dateKey}
              accessibilityRole="button"
              accessibilityLabel={day.accessibilityLabel}
              accessibilityState={{ selected: day.isSelected }}
              onPress={() => onSelectDate(day.date)}
              className={[
                'min-w-0 flex-1 items-center gap-1.5 rounded-xl py-1.5 active:opacity-80',
                day.isSelected ? 'bg-dev-primary/10' : '',
              ].join(' ')}
            >
              <Text
                numberOfLines={1}
                className={[
                  'text-[10px] font-semibold',
                  day.isSelected
                    ? 'text-dev-primaryLight'
                    : 'text-dev-textSecondary',
                ].join(' ')}
              >
                {day.totalMinutes > 0
                  ? formatShortDuration(day.totalMinutes)
                  : '·'}
              </Text>

              <View className="h-28 w-full max-w-[32px] justify-end overflow-hidden rounded-xl bg-dev-secondary/80">
                {day.totalMinutes > 0 ? (
                  <View
                    className="w-full justify-end overflow-hidden rounded-xl bg-dev-primary/30"
                    style={{ height: `${plannedPct}%` }}
                  >
                    {completedWithinDayPct > 0 ? (
                      <View
                        className="w-full rounded-b-xl bg-dev-primary"
                        style={{ height: `${completedWithinDayPct}%` }}
                      />
                    ) : null}
                  </View>
                ) : null}
              </View>

              <Text
                className={[
                  'text-[10px] font-bold',
                  day.isSelected
                    ? 'text-dev-primaryLight'
                    : 'text-dev-textSecondary',
                ].join(' ')}
              >
                {day.label}
              </Text>

              <View
                className={[
                  'h-7 w-7 items-center justify-center rounded-full',
                  day.isSelected
                    ? 'bg-dev-primary'
                    : day.isToday
                      ? 'border border-dev-primaryLight'
                      : '',
                ].join(' ')}
              >
                <Text
                  className={[
                    'text-xs font-bold',
                    day.isSelected
                      ? 'text-dev-on-primary'
                      : day.isToday
                        ? 'text-dev-primaryLight'
                        : 'text-dev-text',
                  ].join(' ')}
                >
                  {day.date.getDate()}
                </Text>
              </View>

              <Text className="text-[9px] text-dev-textSecondary">
                {day.totalCount > 0
                  ? `${day.completedCount}/${day.totalCount}`
                  : '—'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Legenda e resumo do dia selecionado */}
      <View className="flex-row flex-wrap items-center justify-between gap-2 border-t border-dev-border pt-3">
        <View className="flex-row items-center gap-3">
          <View className="flex-row items-center gap-1.5">
            <View className="h-2 w-2 rounded-full bg-dev-primary" />
            <Text className="text-[11px] text-dev-textSecondary">
              Concluído
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="h-2 w-2 rounded-full bg-dev-primary/30" />
            <Text className="text-[11px] text-dev-textSecondary">
              Planejado
            </Text>
          </View>
        </View>

        <Text className="text-[11px] font-medium text-dev-textSecondary">
          {selectedDayStat.totalCount === 0
            ? 'Dia selecionado livre'
            : `${selectedDayStat.totalCount} ${
                selectedDayStat.totalCount === 1 ? 'atividade' : 'atividades'
              } · ${formatDuration(selectedDayStat.totalMinutes)}`}
        </Text>
      </View>
    </View>
  );
}
