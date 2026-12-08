import {
  Check,
  ChevronRight,
  Clock3,
  ExternalLink,
  Pencil,
  Trash2,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import type { StudyTask } from '../../tasks/taskTypes';

interface StudyTaskCardProps {
  task: StudyTask;
  onView: () => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenLink: (url: string) => void;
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
  onView,
  onToggle,
  onEdit,
  onDelete,
  onOpenLink,
}: StudyTaskCardProps) {
  const { colors } = useTheme();
  const { subjects } = useSubjects();
  const linkedSubject = task.subjectId
    ? subjects.find((subject) => subject.id === task.subjectId)
    : undefined;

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
          <Check color={colors.onPrimary} size={21} />
        ) : (
          <Clock3 color={colors.primaryLight} size={20} />
        )}
      </Pressable>

      <View className="min-w-0 flex-1 self-stretch justify-center gap-1">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ver detalhes de ${task.title}`}
          onPress={onView}
          className="gap-1"
        >
          <View className="flex-row items-center justify-between gap-1">
            <Text
              numberOfLines={2}
              className={`min-w-0 flex-1 ${
                task.completed
                  ? 'text-[15px] font-semibold text-dev-textSecondary line-through'
                  : 'text-[15px] font-semibold text-dev-text'
              }`}
            >
              {task.title}
            </Text>
            <ChevronRight color={colors.textSecondary} size={16} />
          </View>
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-xs text-dev-textSecondary">
              {task.startTime} · {formatDuration(task.durationMinutes)}
            </Text>
            {linkedSubject ? (
              <View className="flex-row items-center gap-1.5 rounded-full bg-dev-secondary px-2 py-0.5">
                <View
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: linkedSubject.color }}
                />
                <Text
                  numberOfLines={1}
                  className="max-w-[140px] text-[10px] font-semibold text-dev-textSecondary"
                >
                  {linkedSubject.name}
                </Text>
              </View>
            ) : null}
          </View>
          {task.description ? (
            <Text
              numberOfLines={2}
              className="text-xs leading-5 text-dev-textSecondary"
            >
              {task.description}
            </Text>
          ) : null}
        </Pressable>
        {task.studyLink ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Abrir material de estudo de ${task.title}`}
            onPress={() => {
              if (task.studyLink) onOpenLink(task.studyLink);
            }}
            className="mt-1 flex-row items-center gap-1 self-start"
          >
            <ExternalLink color={colors.primaryLight} size={14} />
            <Text className="text-xs font-semibold text-dev-primaryLight">
              Abrir material
            </Text>
          </Pressable>
        ) : null}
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
