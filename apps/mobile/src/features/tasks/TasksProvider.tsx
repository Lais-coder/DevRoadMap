import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
} from 'react';

import type { NewStudyTask, StudyTask } from './taskTypes';
import { loadStudyTasks, saveStudyTasks } from './taskStorage';

interface TasksContextValue {
  tasks: StudyTask[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  addTask: (task: NewStudyTask) => Promise<void>;
  addTasks: (tasks: NewStudyTask[]) => Promise<void>;
  updateTask: (id: string, changes: NewStudyTask) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
}

const TasksContext = createContext<TasksContextValue | null>(null);

function createTaskId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function TasksProvider({ children }: React.PropsWithChildren) {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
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

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    isLoadedRef.current = false;
    try {
      const loadedTasks = await loadStudyTasks();
      commitLoadedTasks(loadedTasks);
    } catch (error) {
      commitLoadError(error);
    } finally {
      setIsLoading(false);
    }
  }, [commitLoadError, commitLoadedTasks]);

  useEffect(() => {
    let isMounted = true;
    loadStudyTasks()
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
  }, [commitLoadError, commitLoadedTasks]);

  const mutate = useCallback(
    (update: (currentTasks: StudyTask[]) => StudyTask[]) => {
      const operation = operationQueueRef.current.then(async () => {
        if (!isLoadedRef.current) {
          throw new Error('As atividades ainda não foram carregadas.');
        }

        const nextTasks = update(tasksRef.current);
        await saveStudyTasks(nextTasks);
        tasksRef.current = nextTasks;
        setTasks(nextTasks);
      });

      operationQueueRef.current = operation.catch(() => undefined);
      return operation;
    },
    [],
  );

  const addTask = useCallback(
    (newTask: NewStudyTask) =>
      mutate((currentTasks) => {
        const status = newTask.status ?? 'todo';
        return [
          ...currentTasks,
          {
            ...newTask,
            id: createTaskId(),
            status,
            completed: status === 'done',
          },
        ];
      }),
    [mutate],
  );

  const addTasks = useCallback(
    (newTasks: NewStudyTask[]) =>
      mutate((currentTasks) => [
        ...currentTasks,
        ...newTasks.map((newTask) => {
          const status = newTask.status ?? 'todo';
          return {
            ...newTask,
            id: createTaskId(),
            status,
            completed: status === 'done',
          };
        }),
      ]),
    [mutate],
  );

  const updateTask = useCallback(
    (id: string, changes: NewStudyTask) =>
      mutate((currentTasks) => {
        if (!currentTasks.some((task) => task.id === id)) {
          throw new Error('A atividade que você tentou editar não foi encontrada.');
        }
        return currentTasks.map((task) => {
          if (task.id !== id) return task;
          const updatedTask = { ...task, ...changes };
          const status = changes.status ?? task.status;
          return {
            ...updatedTask,
            status,
            completed: status === 'done',
          };
        });
      }),
    [mutate],
  );

  const deleteTask = useCallback(
    (id: string) =>
      mutate((currentTasks) => currentTasks.filter((task) => task.id !== id)),
    [mutate],
  );

  const toggleTask = useCallback(
    (id: string) =>
      mutate((currentTasks) => {
        if (!currentTasks.some((task) => task.id === id)) {
          throw new Error('A atividade que você tentou atualizar não foi encontrada.');
        }
        return currentTasks.map((task) => {
          if (task.id !== id) return task;
          const status = task.status === 'done' ? 'todo' : 'done';
          return { ...task, status, completed: status === 'done' };
        });
      }),
    [mutate],
  );

  const value = useMemo(
    () => ({
      tasks,
      isLoading,
      loadError,
      reload,
      addTask,
      addTasks,
      updateTask,
      deleteTask,
      toggleTask,
    }),
    [
      tasks,
      isLoading,
      loadError,
      reload,
      addTask,
      addTasks,
      updateTask,
      deleteTask,
      toggleTask,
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
