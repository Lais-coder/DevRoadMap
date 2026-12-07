import { Check, Clock3, Pencil, Trash2 } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';
import type { StudyTask } from '../../tasks/taskTypes';

interface StudyTaskCardProps {
  task: StudyTask;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes === 0
    ? `${hours} h`
    : `${hours} h ${remainingMinutes} min`;
}

export function StudyTaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: StudyTaskCardProps) {
  return (
    <View className="flex-row items-center gap-3 rounded-[20px] border border-dev-border bg-dev-surface p-4">
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={
          task.completed
            ? `Marcar ${task.title} como não concluída`
            : `Marcar ${task.title} como concluída`
        }
        accessibilityState={{ checked: task.completed }}
        onPress={onToggle}
        className={
          task.completed
            ? 'h-11 w-11 items-center justify-center rounded-2xl bg-dev-primary'
            : 'h-11 w-11 items-center justify-center rounded-2xl border border-dev-border bg-dev-secondary'
        }
      >
        {task.completed ? (
          <Check color={colors.text} size={21} />
        ) : (
          <Clock3 color={colors.primaryLight} size={20} />
        )}
      </Pressable>

      <View className="min-w-0 flex-1 gap-1">
        <Text
          numberOfLines={2}
          className={
            task.completed
              ? 'text-[15px] font-semibold text-dev-textSecondary line-through'
              : 'text-[15px] font-semibold text-dev-text'
          }
        >
          {task.title}
        </Text>
        <Text className="text-xs text-dev-textSecondary">
          {task.startTime} · {formatDuration(task.durationMinutes)}
        </Text>
      </View>

      <View className="flex-row gap-1">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Editar ${task.title}`}
          onPress={onEdit}
          className="h-10 w-10 items-center justify-center rounded-xl active:bg-dev-secondary"
        >
          <Pencil color={colors.textSecondary} size={17} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Excluir ${task.title}`}
          onPress={onDelete}
          className="h-10 w-10 items-center justify-center rounded-xl active:bg-dev-secondary"
        >
          <Trash2 color={colors.textSecondary} size={17} />
        </Pressable>
      </View>
    </View>
  );
}
