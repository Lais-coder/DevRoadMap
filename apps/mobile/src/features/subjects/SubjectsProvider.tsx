import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  loadSubjectsSnapshot,
  saveSubjectsSnapshot,
  type SubjectsSnapshot,
} from './subjectStorage';
import type {
  NewSubject,
  NewTopic,
  Subject,
  Topic,
  TopicStatus,
} from './subjectTypes';

interface SubjectsContextValue {
  subjects: Subject[];
  topics: Topic[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  addSubject: (subject: NewSubject) => Promise<Subject>;
  updateSubject: (id: string, changes: NewSubject) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  addTopic: (topic: NewTopic) => Promise<Topic>;
  updateTopic: (id: string, changes: NewTopic) => Promise<void>;
  updateTopicStatus: (id: string, status: TopicStatus) => Promise<void>;
  deleteTopic: (id: string) => Promise<void>;
}

const SubjectsContext = createContext<SubjectsContextValue | null>(null);

function createEntityId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function SubjectsProvider({ children }: React.PropsWithChildren) {
  const [snapshot, setSnapshot] = useState<SubjectsSnapshot>({
    subjects: [],
    topics: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const snapshotRef = useRef<SubjectsSnapshot>({ subjects: [], topics: [] });
  const isLoadedRef = useRef(false);
  const operationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const commitLoaded = useCallback((loaded: SubjectsSnapshot) => {
    snapshotRef.current = loaded;
    setSnapshot(loaded);
    isLoadedRef.current = true;
  }, []);

  const commitError = useCallback((error: unknown) => {
    setLoadError(
      error instanceof Error
        ? error.message
        : 'Não foi possível carregar as disciplinas.',
    );
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    isLoadedRef.current = false;
    try {
      const loaded = await loadSubjectsSnapshot();
      commitLoaded(loaded);
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [commitError, commitLoaded]);

  useEffect(() => {
    let isMounted = true;
    loadSubjectsSnapshot()
      .then((loaded) => {
        if (isMounted) commitLoaded(loaded);
      })
      .catch((error: unknown) => {
        if (isMounted) commitError(error);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [commitError, commitLoaded]);

  const mutate = useCallback(
    <T,>(
      update: (current: SubjectsSnapshot) => {
        next: SubjectsSnapshot;
        result: T;
      },
    ): Promise<T> => {
      const operation = operationQueueRef.current.then(async () => {
        if (!isLoadedRef.current) {
          throw new Error('As disciplinas ainda não foram carregadas.');
        }

        const { next, result } = update(snapshotRef.current);
        await saveSubjectsSnapshot(next);
        snapshotRef.current = next;
        setSnapshot(next);
        return result;
      });

      operationQueueRef.current = operation.then(
        () => undefined,
        () => undefined,
      );
      return operation;
    },
    [],
  );

  const addSubject = useCallback(
    (newSubject: NewSubject) =>
      mutate((current) => {
        const created: Subject = {
          ...newSubject,
          id: createEntityId(),
          createdAt: new Date().toISOString(),
        };
        return {
          next: {
            ...current,
            subjects: [...current.subjects, created],
          },
          result: created,
        };
      }),
    [mutate],
  );

  const updateSubject = useCallback(
    (id: string, changes: NewSubject) =>
      mutate((current) => {
        if (!current.subjects.some((subject) => subject.id === id)) {
          throw new Error('A disciplina que você tentou editar não foi encontrada.');
        }
        return {
          next: {
            ...current,
            subjects: current.subjects.map((subject) =>
              subject.id === id ? { ...subject, ...changes } : subject,
            ),
          },
          result: undefined,
        };
      }),
    [mutate],
  );

  const deleteSubject = useCallback(
    (id: string) =>
      mutate((current) => ({
        next: {
          subjects: current.subjects.filter((subject) => subject.id !== id),
          topics: current.topics.filter((topic) => topic.subjectId !== id),
        },
        result: undefined,
      })),
    [mutate],
  );

  const addTopic = useCallback(
    (newTopic: NewTopic) =>
      mutate((current) => {
        if (!current.subjects.some((subject) => subject.id === newTopic.subjectId)) {
          throw new Error('A disciplina selecionada não foi encontrada.');
        }
        const created: Topic = {
          ...newTopic,
          id: createEntityId(),
          createdAt: new Date().toISOString(),
        };
        return {
          next: {
            ...current,
            topics: [...current.topics, created],
          },
          result: created,
        };
      }),
    [mutate],
  );

  const updateTopic = useCallback(
    (id: string, changes: NewTopic) =>
      mutate((current) => {
        if (!current.topics.some((topic) => topic.id === id)) {
          throw new Error('O conteúdo que você tentou editar não foi encontrado.');
        }
        return {
          next: {
            ...current,
            topics: current.topics.map((topic) =>
              topic.id === id ? { ...topic, ...changes } : topic,
            ),
          },
          result: undefined,
        };
      }),
    [mutate],
  );

  const updateTopicStatus = useCallback(
    (id: string, status: TopicStatus) =>
      mutate((current) => {
        if (!current.topics.some((topic) => topic.id === id)) {
          throw new Error('O conteúdo que você tentou atualizar não foi encontrado.');
        }
        return {
          next: {
            ...current,
            topics: current.topics.map((topic) =>
              topic.id === id ? { ...topic, status } : topic,
            ),
          },
          result: undefined,
        };
      }),
    [mutate],
  );

  const deleteTopic = useCallback(
    (id: string) =>
      mutate((current) => ({
        next: {
          ...current,
          topics: current.topics.filter(
            (topic) => topic.id !== id && topic.parentId !== id,
          ),
        },
        result: undefined,
      })),
    [mutate],
  );

  const value = useMemo(
    () => ({
      subjects: snapshot.subjects,
      topics: snapshot.topics,
      isLoading,
      loadError,
      reload,
      addSubject,
      updateSubject,
      deleteSubject,
      addTopic,
      updateTopic,
      updateTopicStatus,
      deleteTopic,
    }),
    [
      snapshot.subjects,
      snapshot.topics,
      isLoading,
      loadError,
      reload,
      addSubject,
      updateSubject,
      deleteSubject,
      addTopic,
      updateTopic,
      updateTopicStatus,
      deleteTopic,
    ],
  );

  return (
    <SubjectsContext.Provider value={value}>
      {children}
    </SubjectsContext.Provider>
  );
}

export function useSubjects() {
  const context = useContext(SubjectsContext);
  if (!context) {
    throw new Error('useSubjects deve ser usado dentro de SubjectsProvider.');
  }
  return context;
}
