import {
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  ExternalLink,
  Pencil,
  Trash2,
  X,
} from 'lucide-react-native';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import type { StudyTask } from '../../tasks/taskTypes';

interface StudyTaskDetailModalProps {
  task: StudyTask;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
  onOpenLink: (url: string) => void;
}

function formatTaskDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${minutes} min`;
  if (remainingMinutes === 0) return `${hours} h`;
  return `${hours} h ${remainingMinutes} min`;
}

export function StudyTaskDetailModal({
  task,
  onClose,
  onEdit,
  onDelete,
  onToggle,
  onOpenLink,
}: StudyTaskDetailModalProps) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const linkedSubject = task.subjectId
    ? subjects.find((subject) => subject.id === task.subjectId)
    : undefined;
  const linkedTopic = task.topicId
    ? topics.find((topic) => topic.id === task.topicId)
    : undefined;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/40 px-4 py-6">
        <Pressable
          accessible={false}
          onPress={onClose}
          className="absolute inset-0"
        />
        <View className="max-h-[88%] w-full max-w-[1100px] overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
          <View className="flex-row items-center justify-between border-b border-dev-border px-5 py-3">
            <View className="flex-row items-center gap-2">
              <CalendarDays color={colors.primaryLight} size={17} />
              <Text className="text-sm font-semibold text-dev-textSecondary">
                Atividade do cronograma
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar detalhes da atividade"
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
            >
              <X color={colors.textSecondary} size={18} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-6 p-5 md:flex-row"
          >
            <View className="min-w-0 flex-1 gap-6">
              <Text className="text-[22px] font-bold leading-7 text-dev-text md:text-[26px]">
                {task.title}
              </Text>

              <View className="gap-3">
                <Text className="text-sm font-bold text-dev-text">
                  Descrição
                </Text>
                <Text className="text-sm leading-6 text-dev-textSecondary">
                  {task.description || 'Nenhuma descrição adicionada.'}
                </Text>
              </View>

              {task.studyLink ? (
                <View className="gap-3">
                  <Text className="text-sm font-bold text-dev-text">
                    Material de estudo
                  </Text>
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel="Abrir material de estudo"
                    onPress={() => {
                      if (task.studyLink) onOpenLink(task.studyLink);
                    }}
                    className="min-h-12 w-full max-w-[360px] flex-row items-center gap-2 rounded-xl border border-dev-border bg-dev-background px-4 active:opacity-80"
                  >
                    <ExternalLink color={colors.primaryLight} size={17} />
                    <Text
                      numberOfLines={2}
                      className="flex-1 text-sm font-semibold text-dev-primaryLight"
                    >
                      {task.studyLink}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>

            <View className="gap-4 md:w-[280px]">
              <View className="gap-3 rounded-2xl border border-dev-border bg-dev-secondary p-4">
                <View className="flex-row items-center justify-between gap-2">
                  <View
                    className={`flex-row items-center gap-2 rounded-xl px-3 py-2 ${
                      task.status === 'done'
                        ? 'bg-dev-primary/20'
                        : task.status === 'doing'
                          ? 'bg-dev-secondary'
                          : 'bg-dev-background'
                    }`}
                  >
                    {task.status === 'done' ? (
                      <Check color={colors.primaryLight} size={16} />
                    ) : (
                      <Clock3 color={colors.textSecondary} size={16} />
                    )}
                    <Text className="text-sm font-semibold text-dev-text">
                      {task.status === 'done'
                        ? 'Feito'
                        : task.status === 'doing'
                          ? 'Fazendo'
                          : 'A fazer'}
                    </Text>
                  </View>
                  <Text className="text-xs text-dev-textSecondary">
                    Status
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={onToggle}
                  className="min-h-10 items-center justify-center rounded-xl border border-dev-border bg-dev-surface px-3 active:opacity-80"
                >
                  <Text className="text-xs font-semibold text-dev-text">
                    {task.status === 'done'
                      ? 'Voltar para a fazer'
                      : 'Marcar como feito'}
                  </Text>
                </Pressable>
              </View>

              <View className="gap-4 rounded-2xl border border-dev-border p-4">
                <Text className="text-sm font-bold text-dev-text">
                  Informações
                </Text>
                {linkedSubject ? (
                  <View className="flex-row items-start gap-3">
                    <BookOpen
                      color={linkedSubject.color}
                      size={17}
                      style={{ marginTop: 2 }}
                    />
                    <View className="flex-1 gap-1">
                      <Text className="text-xs text-dev-textSecondary">
                        Disciplina
                      </Text>
                      <Text className="text-sm font-semibold text-dev-text">
                        {linkedSubject.name}
                      </Text>
                      {linkedTopic ? (
                        <Text className="text-xs text-dev-textSecondary">
                          {linkedTopic.title}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ) : null}
                <View className="flex-row items-start gap-3">
                  <CalendarDays
                    color={colors.textSecondary}
                    size={17}
                    style={{ marginTop: 2 }}
                  />
                  <View className="flex-1 gap-1">
                    <Text className="text-xs text-dev-textSecondary">Data</Text>
                    <Text className="text-sm text-dev-text">
                      {formatTaskDate(task.date)}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-start gap-3">
                  <Clock3
                    color={colors.textSecondary}
                    size={17}
                    style={{ marginTop: 2 }}
                  />
                  <View className="flex-1 gap-1">
                    <Text className="text-xs text-dev-textSecondary">
                      Horário
                    </Text>
                    <Text className="text-sm text-dev-text">
                      {task.startTime}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-start gap-3">
                  <Clock3
                    color={colors.textSecondary}
                    size={17}
                    style={{ marginTop: 2 }}
                  />
                  <View className="flex-1 gap-1">
                    <Text className="text-xs text-dev-textSecondary">
                      Duração
                    </Text>
                    <Text className="text-sm text-dev-text">
                      {formatDuration(task.durationMinutes)}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="flex-row gap-2">
                <Pressable
                  accessibilityRole="button"
                  onPress={onEdit}
                  className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-dev-secondary active:opacity-80"
                >
                  <Pencil color={colors.textSecondary} size={16} />
                  <Text className="text-sm font-semibold text-dev-text">
                    Editar
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Excluir atividade"
                  onPress={onDelete}
                  className="h-11 w-11 items-center justify-center rounded-xl border border-dev-border active:bg-dev-secondary"
                >
                  <Trash2 color={colors.textSecondary} size={17} />
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
