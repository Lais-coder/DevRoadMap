import { CalendarDays } from 'lucide-react-native';
import { useMemo } from 'react';
import { View, type ViewInstance } from 'react-native';

import { Text } from '../../../components/AppText';
import {
  KanbanBoard,
  KanbanCard,
  KanbanCardTag,
  type KanbanColumn,
} from '../../../components/KanbanBoard';
import { useTheme } from '../../../theme/ThemeProvider';
import { formatDateKey } from '../../errors/errorSchedule';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { formatDuration } from '../../week/agendaUtils';
import { useTasks } from '../TasksProvider';
import { getDateKey, type StudyTask, type StudyTaskStatus } from '../taskTypes';

const COLUMNS: readonly KanbanColumn<StudyTaskStatus>[] = [
  { id: 'todo', label: 'A fazer', color: '#94A3B8' },
  { id: 'doing', label: 'Fazendo', color: '#3B82F6' },
  { id: 'done', label: 'Feito', color: '#22C55E' },
];
/** O quadro mostra só as últimas concluídas; a lista completa ficaria enorme. */
const MAX_DONE = 20;

/** Itens por data; nas concluídas, as mais recentes primeiro. */
function arrangeTasks(tasks: StudyTask[], status: StudyTaskStatus) {
  return status === 'done' ? [...tasks].reverse().slice(0, MAX_DONE) : tasks;
}

/** Quadro de atividades por status, usado nos focos, na disciplina e no menu. */
export function TaskStatusBoard({
  tasks,
  onOpenTask,
  onAddTask,
  tag = 'subject',
  getDayViews,
  onHoverDay,
  onDropDay,
}: {
  tasks: StudyTask[];
  onOpenTask: (task: StudyTask) => void;
  onAddTask?: (status: StudyTaskStatus) => void;
  /** O que identifica o card; dentro da disciplina, é o conteúdo. */
  tag?: 'subject' | 'topic';
  /** Dias em que o card pode ser solto para mudar de data. */
  getDayViews?: () => Map<string, ViewInstance>;
  onHoverDay?: (day: string | null) => void;
  onDropDay?: (task: StudyTask, day: string) => void;
}) {
  const { moveTask } = useTasks();
  const sorted = useMemo(
    () =>
      [...tasks].sort((a, b) =>
        `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`),
      ),
    [tasks],
  );
  return (
    <KanbanBoard
      columns={COLUMNS}
      items={sorted}
      getColumn={(task) => task.status}
      getTitle={(task) => task.title}
      renderCard={(task, status) => (
        <TaskCard task={task} status={status} tag={tag} />
      )}
      arrange={arrangeTasks}
      onOpen={onOpenTask}
      onMove={(task, status) => moveTask(task.id, status)}
      onAdd={onAddTask}
      emptyLabel="Nenhuma atividade"
      getZones={getDayViews}
      onHoverZone={onHoverDay}
      onDropZone={onDropDay}
    />
  );
}

function TaskCard({
  task,
  status,
  tag,
}: {
  task: StudyTask;
  status: StudyTaskStatus;
  tag: 'subject' | 'topic';
}) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const subject = subjects.find((item) => item.id === task.subjectId);
  const label =
    tag === 'topic'
      ? topics.find((item) => item.id === task.topicId)?.title
      : subject?.name;
  const today = getDateKey(new Date());
  const isDone = status === 'done';
  const isLate = !isDone && task.date < today;
  return (
    <KanbanCard title={task.title} isDone={isDone}>
      <View className="flex-row items-center gap-1.5">
        <CalendarDays
          color={isLate ? colors.danger : colors.textSecondary}
          size={13}
        />
        <Text
          numberOfLines={1}
          className={`min-w-0 flex-1 text-xs ${isLate ? 'text-dev-danger' : 'text-dev-textSecondary'}`}
        >
          {`${task.date === today ? 'Hoje' : formatDateKey(task.date)}, ${task.startTime} · ${formatDuration(task.durationMinutes)}`}
        </Text>
      </View>
      {label ? (
        <KanbanCardTag
          label={label}
          color={subject?.color ?? colors.textSecondary}
        />
      ) : null}
    </KanbanCard>
  );
}
