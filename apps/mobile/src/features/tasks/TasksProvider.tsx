import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
} from 'react';

import { useApi } from '../auth/useApi';
import { withoutMissingLinks } from '../subjects/studyLinks';
import { useSubjects } from '../subjects/SubjectsProvider';
import type { NewStudyTask, StudyTask, StudyTaskStatus } from './taskTypes';
import { createTasks, fetchTasks, patchTask, removeTask } from './tasksApi';

interface TasksContextValue {
  tasks: StudyTask[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  addTasks: (tasks: NewStudyTask[]) => Promise<void>;
  updateTask: (id: string, changes: NewStudyTask) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  /** Muda só o status, como ao arrastar o card no quadro. */
  moveTask: (id: string, status: StudyTaskStatus) => Promise<void>;
}

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: React.PropsWithChildren) {
  const api = useApi();
  const {
    subjects,
    topics,
    isLoading: subjectsLoading,
    loadError: subjectsError,
  } = useSubjects();
  const canCheckLinks = !subjectsLoading && !subjectsError;
  const [storedTasks, setTasks] = useState<StudyTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const tasksRef = useRef<StudyTask[]>([]);
  const isLoadedRef = useRef(false);
  const operationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const commitLoadedTasks = useCallback((loadedTasks: StudyTask[]) => {
    tasksRef.current = loadedTasks;
    setTasks(loadedTasks);
    isLoadedRef.current = true;
  }, []);

  const commitLoadError = useCallback((error: unknown) => {
    const message =
      error instanceof Error
        ? error.message
        : 'Não foi possível carregar as atividades.';
    setLoadError(message);
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchTasks(api)
      .then((loadedTasks) => {
        if (isMounted) commitLoadedTasks(loadedTasks);
      })
      .catch((error: unknown) => {
        if (isMounted) commitLoadError(error);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [api, commitLoadError, commitLoadedTasks]);

  /** Uma operação por vez, para uma resposta não desfazer a outra. */
  const enqueue = useCallback((run: () => Promise<void>) => {
    const operation = operationQueueRef.current.then(run);
    operationQueueRef.current = operation.catch(() => undefined);
    return operation;
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      await enqueue(async () => commitLoadedTasks(await fetchTasks(api)));
    } catch (error) {
      commitLoadError(error);
    } finally {
      setIsLoading(false);
    }
  }, [api, commitLoadError, commitLoadedTasks, enqueue]);

  /** Grava na API e só então atualiza a tela com a resposta. */
  const mutate = useCallback(
    (update: (currentTasks: StudyTask[]) => Promise<StudyTask[]>) =>
      enqueue(async () => {
        if (!isLoadedRef.current) {
          throw new Error('As atividades ainda não foram carregadas.');
        }
        commitLoadedTasks(await update(tasksRef.current));
      }),
    [commitLoadedTasks, enqueue],
  );

  const addTasks = useCallback(
    (newTasks: NewStudyTask[]) =>
      mutate(async (currentTasks) => [
        ...currentTasks,
        ...(await createTasks(api, newTasks)),
      ]),
    [api, mutate],
  );

  const patch = useCallback(
    (id: string, change: (task: StudyTask) => Partial<NewStudyTask>) =>
      mutate(async (currentTasks) => {
        const task = currentTasks.find((item) => item.id === id);
        if (!task) {
          throw new Error(
            'A atividade que você tentou editar não foi encontrada.',
          );
        }
        const linked = canCheckLinks
          ? withoutMissingLinks(task, subjects, topics)
          : task;
        const updated = await patchTask(api, id, {
          ...linked,
          ...change(linked),
        });
        return currentTasks.map((item) => (item.id === id ? updated : item));
      }),
    [api, canCheckLinks, mutate, subjects, topics],
  );

  const updateTask = useCallback(
    (id: string, changes: NewStudyTask) =>
      patch(id, (task) => ({
        ...changes,
        status: changes.status ?? task.status,
      })),
    [patch],
  );

  const deleteTask = useCallback(
    (id: string) =>
      mutate(async (currentTasks) => {
        await removeTask(api, id);
        return currentTasks.filter((task) => task.id !== id);
      }),
    [api, mutate],
  );

  const toggleTask = useCallback(
    (id: string) =>
      patch(id, (task) => ({
        status: task.status === 'done' ? 'todo' : 'done',
      })),
    [patch],
  );

  const moveTask = useCallback(
    (id: string, status: StudyTaskStatus) => patch(id, () => ({ status })),
    [patch],
  );

  const tasks = useMemo(
    () =>
      canCheckLinks
        ? storedTasks.map((task) => withoutMissingLinks(task, subjects, topics))
        : storedTasks,
    [canCheckLinks, storedTasks, subjects, topics],
  );

  const value = useMemo(
    () => ({
      tasks,
      isLoading,
      loadError,
      reload,
      addTasks,
      updateTask,
      deleteTask,
      toggleTask,
      moveTask,
    }),
    [
      tasks,
      isLoading,
      loadError,
      reload,
      addTasks,
      updateTask,
      deleteTask,
      toggleTask,
      moveTask,
    ],
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks deve ser usado dentro de TasksProvider.');
  }
  return context;
}
