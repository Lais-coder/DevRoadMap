import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useApi } from '../auth/useApi';
import {
  createSubject,
  createTopic,
  fetchSubjectsSnapshot,
  patchSubject,
  patchTopic,
  removeSubject,
  removeTopic,
  type SubjectsSnapshot,
} from './subjectsApi';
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

function replaceById<T extends { id: string }>(items: T[], updated: T) {
  return items.map((item) => (item.id === updated.id ? updated : item));
}

/** A API exclui o conteúdo com os subconteúdos de todos os níveis. */
function withoutTopicTree(topics: Topic[], rootId: string): Topic[] {
  const childIds = topics
    .filter((topic) => topic.parentId === rootId)
    .map((topic) => topic.id);
  return childIds.reduce(
    withoutTopicTree,
    topics.filter((topic) => topic.id !== rootId),
  );
}

export function SubjectsProvider({ children }: React.PropsWithChildren) {
  const api = useApi();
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

  useEffect(() => {
    let isMounted = true;
    fetchSubjectsSnapshot(api)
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
  }, [api, commitError, commitLoaded]);

  /** Uma operação por vez, para uma resposta não desfazer a outra. */
  const enqueue = useCallback(<T,>(run: () => Promise<T>): Promise<T> => {
    const operation = operationQueueRef.current.then(run);
    operationQueueRef.current = operation.then(
      () => undefined,
      () => undefined,
    );
    return operation;
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      await enqueue(async () => commitLoaded(await fetchSubjectsSnapshot(api)));
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [api, commitError, commitLoaded, enqueue]);

  /** Grava na API e só então atualiza a tela com a resposta. */
  const mutate = useCallback(
    <T,>(
      send: () => Promise<T>,
      update: (current: SubjectsSnapshot, result: T) => SubjectsSnapshot,
    ): Promise<T> =>
      enqueue(async () => {
        if (!isLoadedRef.current) {
          throw new Error('As disciplinas ainda não foram carregadas.');
        }
        const result = await send();
        commitLoaded(update(snapshotRef.current, result));
        return result;
      }),
    [commitLoaded, enqueue],
  );

  const addSubject = useCallback(
    (newSubject: NewSubject) =>
      mutate(
        () => createSubject(api, newSubject),
        (current, created) => ({
          ...current,
          subjects: [...current.subjects, created],
        }),
      ),
    [api, mutate],
  );

  const updateSubject = useCallback(
    async (id: string, changes: NewSubject) => {
      await mutate(
        () => patchSubject(api, id, changes),
        (current, updated) => ({
          ...current,
          subjects: replaceById(current.subjects, updated),
        }),
      );
    },
    [api, mutate],
  );

  const deleteSubject = useCallback(
    async (id: string) => {
      await mutate(
        () => removeSubject(api, id),
        (current) => ({
          subjects: current.subjects.filter((subject) => subject.id !== id),
          topics: current.topics.filter((topic) => topic.subjectId !== id),
        }),
      );
    },
    [api, mutate],
  );

  const addTopic = useCallback(
    (newTopic: NewTopic) =>
      mutate(
        () => createTopic(api, newTopic),
        (current, created) => ({
          ...current,
          topics: [...current.topics, created],
        }),
      ),
    [api, mutate],
  );

  const updateTopic = useCallback(
    async (id: string, changes: NewTopic) => {
      await mutate(
        () => patchTopic(api, id, changes),
        (current, updated) => ({
          ...current,
          topics: replaceById(current.topics, updated),
        }),
      );
    },
    [api, mutate],
  );

  const updateTopicStatus = useCallback(
    async (id: string, status: TopicStatus) => {
      const topic = snapshotRef.current.topics.find((item) => item.id === id);
      if (!topic) {
        throw new Error(
          'O conteúdo que você tentou atualizar não foi encontrado.',
        );
      }
      await updateTopic(id, { ...topic, status });
    },
    [updateTopic],
  );

  const deleteTopic = useCallback(
    async (id: string) => {
      await mutate(
        () => removeTopic(api, id),
        (current) => ({
          ...current,
          topics: withoutTopicTree(current.topics, id),
        }),
      );
    },
    [api, mutate],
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
