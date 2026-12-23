import { ArrowRight, CalendarPlus, Plus } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { getDateKey, type StudyTask } from '../../tasks/taskTypes';
import { formatDuration } from '../agendaUtils';
import type { TaskActions } from '../useTaskActions';
import { StudyTaskCard } from './StudyTaskCard';
import { WeekStrip } from './WeekStrip';

interface AgendaPanelProps {
  tasksByDate: Map<string, StudyTask[]>;
  selectedDate: Date;
  isLoading: boolean;
  actions: TaskActions;
  onSelectDate: (date: Date) => void;
  /** Fora da tela Agenda, mostra o atalho para ela. */
  onOpenAgenda?: () => void;
}

function getDaySummary(tasks: StudyTask[]) {
  if (tasks.length === 0) return 'Nenhuma atividade planejada';
  const minutes = tasks.reduce((sum, task) => sum + task.durationMinutes, 0);
  const completed = tasks.filter((task) => task.completed).length;
  return [
    `${tasks.length} ${tasks.length === 1 ? 'atividade' : 'atividades'}`,
    formatDuration(minutes),
    `${completed}/${tasks.length} concluídas`,
  ].join(' · ');
}

/** Semana e lista do dia selecionado, usadas na Agenda e na Visão geral. */
export function AgendaPanel({
  tasksByDate,
  selectedDate,
  isLoading,
  actions,
  onSelectDate,
  onOpenAgenda,
}: AgendaPanelProps) {
  const { colors } = useTheme();
  const dayTasks = tasksByDate.get(getDateKey(selectedDate)) ?? [];

  return (
    <View className="overflow-hidden rounded-[24px] bg-dev-primary/25">
      <WeekStrip
        selectedDate={selectedDate}
        summary={isLoading ? 'Carregando...' : getDaySummary(dayTasks)}
        tasksByDate={tasksByDate}
        onSelectDate={onSelectDate}
      />
      <View className="gap-3 rounded-t-[24px] bg-dev-background p-4">
        {actions.actionError && (
          <Text
            accessibilityRole="alert"
            className="rounded-xl border border-dev-danger/40 bg-dev-surface px-4 py-3 text-sm text-dev-danger"
          >
            {actions.actionError}
          </Text>
        )}

        <View className="flex-row items-center justify-between gap-2">
          <Text className="min-w-0 flex-1 text-[17px] text-dev-text">
            Agenda do dia
          </Text>
          {dayTasks.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={actions.openCreateForm}
              className="flex-row items-center gap-1.5 px-1 py-2 active:opacity-75"
            >
              <Plus color={colors.primaryLight} size={16} />
              <Text className="text-xs text-dev-primaryLight">Adicionar</Text>
            </Pressable>
          ) : null}
          {onOpenAgenda ? (
            <Pressable
              accessibilityRole="button"
              onPress={onOpenAgenda}
              className="flex-row items-center gap-1.5 px-1 py-2 active:opacity-75"
            >
              <Text className="text-xs text-dev-primaryLight">Ver agenda</Text>
              <ArrowRight color={colors.primaryLight} size={14} />
            </Pressable>
          ) : null}
        </View>

        {isLoading ? (
          <View className="items-center rounded-[20px] border border-dev-border bg-dev-surface px-5 py-8">
            <Text className="text-sm text-dev-textSecondary">
              Carregando suas atividades...
            </Text>
          </View>
        ) : dayTasks.length > 0 ? (
          <View className="gap-3">
            {dayTasks.map((task) => (
              <StudyTaskCard
                key={task.id}
                task={task}
                onView={() => actions.openTask(task)}
                onToggle={() => void actions.toggle(task)}
                onEdit={() => actions.openEditForm(task)}
                onDelete={() => actions.askDelete(task)}
                onOpenLink={(url) => void actions.openLink(url)}
              />
            ))}
          </View>
        ) : (
          <View className="items-center rounded-[20px] border border-dev-border bg-dev-surface px-5 py-7">
            <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl bg-dev-secondary">
              <CalendarPlus color={colors.primaryLight} size={23} />
            </View>
            <Text className="text-[15px] text-dev-text">Dia livre</Text>
            <Text className="mt-1.5 max-w-[250px] text-center text-xs leading-[18px] text-dev-textSecondary">
              Ainda não há estudos planejados para este dia. Adicione
              uma atividade para organizar sua rotina.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={actions.openCreateForm}
              disabled={isLoading}
              className="mt-4 min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-dev-primary px-4 active:opacity-80"
            >
              <Plus color={colors.onPrimary} size={17} />
              <Text className="text-xs text-dev-on-primary">
                Adicionar atividade
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}
