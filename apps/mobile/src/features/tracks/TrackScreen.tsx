import { router, useLocalSearchParams } from 'expo-router';
import {
  AlertTriangle,
  CalendarDays,
  ChartNoAxesColumn,
  LayoutGrid,
  Link2,
  Plus,
  Target,
  Timer,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Text } from '../../components/AppText';
import { FadeInView } from '../../components/FadeInView';
import { useTheme } from '../../theme/ThemeProvider';
import {
  ActionButton,
  BarRow,
  Card,
  Chip,
  EmptyText,
  SectionTitle,
  showActionError,
  StatTile,
} from '../errors/components/ErrorUi';
import { NotebookPage } from '../errors/components/NotebookPage';
import { NotebookView } from '../errors/components/NotebookView';
import { PerformanceView } from '../errors/components/PerformanceView';
import { useQuestionModals } from '../errors/components/QuestionModals';
import { QuestionQueue } from '../errors/components/QuestionQueue';
import { StrategyView } from '../errors/components/StrategyView';
import { TabBar, type TabItem } from '../errors/components/TabBar';
import { UnclassifiedNotice } from '../errors/components/UnclassifiedNotice';
import { getWeekRange } from '../errors/errorInsights';
import {
  buildAgenda,
  describeReviewDate,
  formatDateKey,
  parseDateKey,
} from '../errors/errorSchedule';
import { useErrors } from '../errors/ErrorsProvider';
import { EssayFormModal } from '../essays/components/EssayFormModal';
import { useEssays } from '../essays/EssaysProvider';
import { ESSAY_STATUS_MAP } from '../essays/essayTypes';
import { TrackGoalsCard } from '../goals/components/TrackGoalsCard';
import { LinksView } from '../links/components/LinksView';
import { StudyModeView } from '../study-timer/components/StudyModeView';
import { SubjectFormModal } from '../subjects/components/SubjectFormModal';
import { useSubjects } from '../subjects/SubjectsProvider';
import type { Subject } from '../subjects/subjectTypes';
import { TaskStatusBoard } from '../tasks/components/TaskStatusBoard';
import { DeleteTaskModal } from '../tasks/components/DeleteTaskModal';
import { openSafeStudyLink } from '../tasks/studyLink';
import { useTasks } from '../tasks/TasksProvider';
import { getDateKey, type StudyTask } from '../tasks/taskTypes';
import { withoutPastWeeksDone } from '../week/agendaUtils';
import {
  loadTaskView,
  saveTaskView,
  type TaskView,
} from '../tasks/taskViewStorage';
import { StudyTaskCard } from '../week/components/StudyTaskCard';
import { StudyTaskDetailModal } from '../week/components/StudyTaskDetailModal';
import { TaskFormModal } from '../week/components/TaskFormModal';
import {
  belongsToTrack,
  STUDY_TRACK_MAP,
  type StudyTrack,
} from './trackTypes';

type TrackTab =
  | 'summary'
  | 'study'
  | 'tasks'
  | 'links'
  | 'notebook'
  | 'performance';

const TABS: readonly TabItem<TrackTab>[] = [
  { id: 'summary', label: 'Resumo', icon: LayoutGrid },
  { id: 'study', label: 'Modo estudo', shortLabel: 'Estudo', icon: Timer },
  { id: 'tasks', label: 'Atividades', icon: CalendarDays },
  { id: 'links', label: 'Links', icon: Link2 },
  {
    id: 'notebook',
    label: 'Caderno de erros',
    shortLabel: 'Caderno',
    icon: AlertTriangle,
  },
  { id: 'performance', label: 'Desempenho', icon: ChartNoAxesColumn },
];

type FormModal =
  | { type: 'subject' }
  | { type: 'essay' }
  | { type: 'task'; task?: StudyTask };

/** Página de um foco de estudo (UECE, Concurso, ENEM ou Inglês). */
export function TrackScreen({ track }: { track: StudyTrack }) {
  const { colors } = useTheme();
  const config = STUDY_TRACK_MAP[track];
  const { errors: allErrors } = useErrors();
  const subjectsState = useSubjects();
  const tasksState = useTasks();
  const essaysState = useEssays();
  const { subjects: allSubjects, topics: allTopics } = subjectsState;
  const questionModals = useQuestionModals(track);

  const [activeTab, setActiveTab] = useState<TrackTab>('summary');
  // O aviso do cronômetro e os outros focos abrem esta página direto nele.
  const { tab, request } = useLocalSearchParams<{
    tab?: string;
    request?: string;
  }>();
  const [lastRequest, setLastRequest] = useState<string>();
  if (request !== lastRequest) {
    setLastRequest(request);
    if (tab === 'study') setActiveTab('study');
  }
  const [isChoosing, setIsChoosing] = useState(false);
  const [form, setForm] = useState<FormModal | null>(null);
  const [taskView, setTaskView] = useState<TaskView>('list');
  useEffect(() => {
    void loadTaskView().then(setTaskView);
  }, []);
  const [viewingTaskId, setViewingTaskId] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isLoading =
    subjectsState.isLoading || tasksState.isLoading || essaysState.isLoading;
  const loadError =
    subjectsState.loadError ?? tasksState.loadError ?? essaysState.loadError;

  const isHere = (item: { track?: StudyTrack; subjectId?: string }) =>
    belongsToTrack(item, track, allSubjects);
  const subjects = allSubjects.filter((item) => item.tracks.includes(track));
  const subjectIds = new Set(subjects.map((item) => item.id));
  const topics = allTopics.filter((item) => subjectIds.has(item.subjectId));
  const errors = allErrors.filter(isHere);
  const essays = essaysState.essays.filter((item) => item.track === track);
  const tasks = tasksState.tasks
    .filter(isHere)
    .sort((a, b) =>
      `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`),
    );

  const viewingTask = tasks.find((item) => item.id === viewingTaskId);

  const now = new Date();
  const today = getDateKey(now);
  const currentTasks = withoutPastWeeksDone(tasks, now);
  const week = getWeekRange(now);
  const weekTasks = tasks.filter(
    (item) => item.date >= week.start && item.date <= week.end,
  );
  const agenda = buildAgenda(errors, today);
  const completedTopics = topics.filter(
    (item) => item.status === 'completed',
  ).length;
  const taskSections = [
    {
      title: 'Atrasadas',
      items: tasks.filter((item) => !item.completed && item.date < today),
    },
    {
      title: 'Próximas',
      items: tasks.filter((item) => !item.completed && item.date >= today),
    },
    {
      title: 'Concluídas na semana',
      items: currentTasks.filter((item) => item.completed).reverse(),
    },
  ].filter((section) => section.items.length > 0);

  function changeTaskView(view: TaskView) {
    setTaskView(view);
    saveTaskView(view).catch(() => undefined);
  }

  function toggleTask(task: StudyTask) {
    tasksState.toggleTask(task.id).catch(showActionError);
  }

  function openTaskLink(url: string) {
    openSafeStudyLink(url).catch(showActionError);
  }

  function toggleSubject(subject: Subject) {
    const { id, createdAt: _createdAt, ...data } = subject;
    subjectsState
      .updateSubject(id, {
        ...data,
        tracks: subject.tracks.includes(track)
          ? subject.tracks.filter((item) => item !== track)
          : [...subject.tracks, track],
      })
      .catch(showActionError);
  }

  async function handleDeleteTask() {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await tasksState.deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  const newTaskButton = (
    <ActionButton
      label="Nova atividade"
      icon={<Plus color={colors.onPrimary} size={16} />}
      onPress={() => setForm({ type: 'task' })}
    />
  );

  const summary = (
    <View className="gap-5">
      <TrackGoalsCard track={track} />

      <View className="flex-row flex-wrap gap-3">
        <StatTile
          label="Conteúdos concluídos"
          value={`${completedTopics}/${topics.length}`}
        />
        <StatTile
          label="Atividades da semana"
          value={`${weekTasks.filter((item) => item.completed).length}/${weekTasks.length}`}
        />
        <StatTile
          label="Revisões para fazer"
          value={agenda.overdue.length + agenda.today.length}
        />
        <StatTile
          label="Questões sem correção"
          value={agenda.awaitingCorrection.length}
        />
      </View>

      <QuestionQueue errors={errors} />

      <View className="gap-4 md:flex-row md:items-start">
        <Card className="md:flex-1">
          <SectionTitle
            title="Disciplinas"
            subtitle="Conteúdos concluídos em cada uma"
          />
          {subjects.length === 0 ? (
            <EmptyText>
              {allSubjects.length > 0
                ? `Escolha quais das suas disciplinas fazem parte de ${config.label}.`
                : 'Crie a primeira disciplina para começar a acompanhar.'}
            </EmptyText>
          ) : (
            subjects.map((subject) => {
              const items = topics.filter(
                (item) => item.subjectId === subject.id,
              );
              const done = items.filter(
                (item) => item.status === 'completed',
              ).length;
              return (
                <BarRow
                  key={subject.id}
                  label={subject.name}
                  detail={
                    items.length > 0
                      ? `${done}/${items.length}`
                      : 'Sem conteúdos'
                  }
                  value={done}
                  max={items.length}
                  color={colors.primary}
                />
              );
            })
          )}
          {isChoosing ? (
            <View className="flex-row flex-wrap gap-2 border-t border-dev-border pt-3">
              {allSubjects.map((subject) => (
                <Chip
                  key={subject.id}
                  label={subject.name}
                  color={subject.color}
                  active={subject.tracks.includes(track)}
                  onPress={() => toggleSubject(subject)}
                />
              ))}
            </View>
          ) : null}
          <View className="flex-row flex-wrap gap-2">
            {allSubjects.length > 0 ? (
              <ActionButton
                label={isChoosing ? 'Pronto' : 'Escolher disciplinas'}
                variant="secondary"
                onPress={() => setIsChoosing((value) => !value)}
              />
            ) : null}
            <ActionButton
              label="Nova disciplina"
              variant="secondary"
              onPress={() => setForm({ type: 'subject' })}
            />
            {subjects.length > 0 ? (
              <ActionButton
                label="Ver conteúdos"
                variant="secondary"
                onPress={() => router.push('/subjects')}
              />
            ) : null}
          </View>
        </Card>

        <Card className="md:flex-1">
          <SectionTitle title="Redações" />
          {essays.length === 0 ? (
            <EmptyText>Nenhuma redação para {config.label} ainda.</EmptyText>
          ) : (
            essays.slice(0, 5).map((essay) => (
              <Pressable
                key={essay.id}
                accessibilityRole="button"
                onPress={() => router.push('/essays')}
                className="gap-0.5 active:opacity-80"
              >
                <Text
                  className="text-sm text-dev-text"
                  numberOfLines={2}
                >
                  {essay.theme}
                </Text>
                <Text className="text-xs text-dev-textSecondary">
                  {ESSAY_STATUS_MAP[essay.status].label}
                  {essay.score !== undefined ? ` · Nota ${essay.score}` : ''}
                </Text>
              </Pressable>
            ))
          )}
          <View className="flex-row flex-wrap gap-2">
            <ActionButton
              label="Nova redação"
              variant="secondary"
              onPress={() => setForm({ type: 'essay' })}
            />
          </View>
        </Card>
      </View>
    </View>
  );

  const taskList = (
    <View className="gap-5">
      <View className="flex-row flex-wrap items-center justify-between gap-3">
        <View className="flex-row gap-2">
          <Chip
            label="Lista"
            active={taskView === 'list'}
            onPress={() => changeTaskView('list')}
          />
          <Chip
            label="Quadro"
            active={taskView === 'board'}
            onPress={() => changeTaskView('board')}
          />
        </View>
        {newTaskButton}
      </View>
      {currentTasks.length > 0 && taskView === 'board' ? (
        <TaskStatusBoard
          tasks={currentTasks}
          onOpenTask={(task) => setViewingTaskId(task.id)}
        />
      ) : taskSections.length === 0 ? (
        <Card>
          <EmptyText>
            Nenhuma atividade para {config.label}. Planeje um horário de estudo
            ou um simulado.
          </EmptyText>
        </Card>
      ) : (
        taskSections.map((section) => (
          <View key={section.title} className="gap-3">
            <SectionTitle title={section.title} />
            {section.items.map((task) => (
              <View key={task.id} className="gap-1.5">
                <Text className="text-xs text-dev-textSecondary">
                  {task.completed && task.date !== today
                    ? formatDateKey(task.date)
                    : describeReviewDate(task.date, today)}
                </Text>
                <StudyTaskCard
                  task={task}
                  onView={() => setViewingTaskId(task.id)}
                  onToggle={() => toggleTask(task)}
                  onEdit={() => setForm({ type: 'task', task })}
                  onDelete={() => setTaskToDelete(task)}
                  onOpenLink={openTaskLink}
                />
              </View>
            ))}
          </View>
        ))
      )}
    </View>
  );

  const notebook = (
    <View className="gap-4">
      <UnclassifiedNotice />
      <NotebookView
        errors={errors}
        trackLabel={config.label}
        questionModals={questionModals}
      />
    </View>
  );

  const performance = (
    <View className="gap-6">
      <PerformanceView errors={errors} />
      <View className="gap-4">
        <Text className="text-lg text-dev-text">Análise</Text>
        <StrategyView
          errors={errors}
          onOpen={questionModals.actions.onOpen}
        />
      </View>
    </View>
  );

  return (
    <NotebookPage
      title={config.label}
      subtitle={config.description}
      icon={Target}
      modals={
        <>
          {questionModals.modals}
          {form?.type === 'subject' ? (
            <SubjectFormModal
              visible
              initialTracks={[track]}
              onClose={() => setForm(null)}
              onSave={async (data) => {
                await subjectsState.addSubject(data);
              }}
            />
          ) : null}
          {form?.type === 'essay' ? (
            <EssayFormModal
              visible
              initialTrack={track}
              onClose={() => setForm(null)}
              onSave={async (data) => {
                await essaysState.addEssay(data);
              }}
            />
          ) : null}
          {viewingTask ? (
            <StudyTaskDetailModal
              task={viewingTask}
              onClose={() => setViewingTaskId(null)}
              onEdit={() => {
                setViewingTaskId(null);
                setForm({ type: 'task', task: viewingTask });
              }}
              onDelete={() => {
                setViewingTaskId(null);
                setTaskToDelete(viewingTask);
              }}
              onToggle={() => toggleTask(viewingTask)}
              onOpenLink={openTaskLink}
            />
          ) : null}
          {form?.type === 'task' ? (
            <TaskFormModal
              visible
              task={form.task}
              initialTrack={track}
              selectedDate={form.task ? parseDateKey(form.task.date) : now}
              onClose={() => setForm(null)}
              onSave={async (items) => {
                if (form.task) {
                  await tasksState.updateTask(form.task.id, items[0]);
                } else {
                  await tasksState.addTasks(items);
                }
              }}
            />
          ) : null}
          <DeleteTaskModal
            task={taskToDelete}
            isDeleting={isDeleting}
            onCancel={() => setTaskToDelete(null)}
            onConfirm={() => void handleDeleteTask()}
          />
        </>
      }
    >
      {isLoading ? (
        <View className="items-center py-16">
          <ActivityIndicator color={colors.primaryLight} size="large" />
        </View>
      ) : loadError ? (
        <Card>
          <Text className="text-center text-sm text-dev-danger">
            {loadError}
          </Text>
          <ActionButton
            label="Tentar novamente"
            variant="secondary"
            onPress={() => {
              void subjectsState.reload();
              void tasksState.reload();
              void essaysState.reload();
            }}
          />
        </Card>
      ) : (
        <>
          <TabBar tabs={TABS} active={activeTab} onChange={setActiveTab} />
          <FadeInView key={activeTab} offsetY={6} duration={180}>
            {activeTab === 'summary' ? (
              summary
            ) : activeTab === 'study' ? (
              <StudyModeView track={track} />
            ) : activeTab === 'tasks' ? (
              taskList
            ) : activeTab === 'links' ? (
              <LinksView track={track} />
            ) : activeTab === 'notebook' ? (
              notebook
            ) : (
              performance
            )}
          </FadeInView>
        </>
      )}
    </NotebookPage>
  );
}
