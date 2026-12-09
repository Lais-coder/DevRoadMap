import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { loadErrorQuestions, saveErrorQuestions } from './errorStorage';
import type {
  ErrorCategory,
  ErrorQuestion,
  ErrorStatus,
  NewErrorQuestion,
} from './errorTypes';

interface ErrorsContextValue {
  errors: ErrorQuestion[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  addError: (input: NewErrorQuestion) => Promise<ErrorQuestion>;
  updateError: (id: string, changes: NewErrorQuestion) => Promise<void>;
  updateErrorStatus: (id: string, status: ErrorStatus) => Promise<void>;
  updateErrorCategory: (id: string, category: ErrorCategory) => Promise<void>;
  incrementReviewCount: (id: string) => Promise<void>;
  deleteError: (id: string) => Promise<void>;
}

const ErrorsContext = createContext<ErrorsContextValue | null>(null);

function createErrorId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeOptionalText(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeInput(input: NewErrorQuestion): NewErrorQuestion {
  return {
    title: input.title.trim(),
    source: normalizeOptionalText(input.source),
    subjectId: normalizeOptionalText(input.subjectId),
    topicId: normalizeOptionalText(input.topicId),
    category: input.category,
    status: input.status,
    mistakeNotes: normalizeOptionalText(input.mistakeNotes),
    correctionNotes: normalizeOptionalText(input.correctionNotes),
    studyLink: normalizeOptionalText(input.studyLink),
  };
}

export function ErrorsProvider({ children }: React.PropsWithChildren) {
  const [errors, setErrors] = useState<ErrorQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const errorsRef = useRef<ErrorQuestion[]>([]);
  const isLoadedRef = useRef(false);
  const operationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const commitLoaded = useCallback((loaded: ErrorQuestion[]) => {
    errorsRef.current = loaded;
    setErrors(loaded);
    isLoadedRef.current = true;
  }, []);

  const commitError = useCallback((error: unknown) => {
    setLoadError(
      error instanceof Error
        ? error.message
        : 'Não foi possível carregar o caderno de erros.',
    );
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    isLoadedRef.current = false;
    try {
      const loaded = await loadErrorQuestions();
      commitLoaded(loaded);
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [commitError, commitLoaded]);

  useEffect(() => {
    let isMounted = true;
    loadErrorQuestions()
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
      update: (current: ErrorQuestion[]) => {
        next: ErrorQuestion[];
        result: T;
      },
    ): Promise<T> => {
      const operation = operationQueueRef.current.then(async () => {
        if (!isLoadedRef.current) {
          throw new Error(
            'Aguarde o carregamento do caderno de erros antes de salvar alterações.',
          );
        }

        const { next, result } = update(errorsRef.current);
        await saveErrorQuestions(next);
        errorsRef.current = next;
        setErrors(next);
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

  const addError = useCallback(
    async (input: NewErrorQuestion): Promise<ErrorQuestion> => {
      const normalized = normalizeInput(input);
      if (!normalized.title) {
        throw new Error('Informe a questão ou o erro encontrado.');
      }

      const now = new Date().toISOString();
      const created: ErrorQuestion = {
        id: createErrorId(),
        ...normalized,
        reviewCount: 0,
        createdAt: now,
        updatedAt: now,
      };

      return mutate((current) => ({
        next: [created, ...current],
        result: created,
      }));
    },
    [mutate],
  );

  const updateError = useCallback(
    async (id: string, changes: NewErrorQuestion) => {
      const normalized = normalizeInput(changes);
      if (!normalized.title) {
        throw new Error('Informe a questão ou o erro encontrado.');
      }

      await mutate((current) => ({
        next: current.map((item) =>
          item.id === id
            ? {
                ...item,
                ...normalized,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
        result: undefined,
      }));
    },
    [mutate],
  );

  const updateErrorStatus = useCallback(
    async (id: string, status: ErrorStatus) => {
      await mutate((current) => ({
        next: current.map((item) =>
          item.id === id
            ? { ...item, status, updatedAt: new Date().toISOString() }
            : item,
        ),
        result: undefined,
      }));
    },
    [mutate],
  );

  const updateErrorCategory = useCallback(
    async (id: string, category: ErrorCategory) => {
      await mutate((current) => ({
        next: current.map((item) =>
          item.id === id
            ? { ...item, category, updatedAt: new Date().toISOString() }
            : item,
        ),
        result: undefined,
      }));
    },
    [mutate],
  );

  const incrementReviewCount = useCallback(
    async (id: string) => {
      const now = new Date().toISOString();
      await mutate((current) => ({
        next: current.map((item) =>
          item.id === id
            ? {
                ...item,
                reviewCount: item.reviewCount + 1,
                lastReviewedAt: now,
                updatedAt: now,
              }
            : item,
        ),
        result: undefined,
      }));
    },
    [mutate],
  );

  const deleteError = useCallback(
    async (id: string) => {
      await mutate((current) => ({
        next: current.filter((item) => item.id !== id),
        result: undefined,
      }));
    },
    [mutate],
  );

  const value = useMemo<ErrorsContextValue>(
    () => ({
      errors,
      isLoading,
      loadError,
      reload,
      addError,
      updateError,
      updateErrorStatus,
      updateErrorCategory,
      incrementReviewCount,
      deleteError,
    }),
    [
      errors,
      isLoading,
      loadError,
      reload,
      addError,
      updateError,
      updateErrorStatus,
      updateErrorCategory,
      incrementReviewCount,
      deleteError,
    ],
  );

  return (
    <ErrorsContext.Provider value={value}>{children}</ErrorsContext.Provider>
  );
}

export function useErrors() {
  const context = useContext(ErrorsContext);
  if (!context) {
    throw new Error('useErrors must be used inside ErrorsProvider.');
  }
  return context;
}
