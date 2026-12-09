import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { loadStudyReviews, saveStudyReviews } from './reviewStorage';
import type {
  NewStudyReview,
  ReviewDifficulty,
  ReviewStatus,
  StudyReview,
} from './reviewTypes';

interface ReviewsContextValue {
  reviews: StudyReview[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  addReview: (input: NewStudyReview) => Promise<StudyReview>;
  updateReview: (id: string, changes: NewStudyReview) => Promise<void>;
  updateReviewStatus: (id: string, status: ReviewStatus) => Promise<void>;
  updateReviewDifficulty: (
    id: string,
    difficulty: ReviewDifficulty,
  ) => Promise<void>;
  recordReviewPass: (id: string) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;
}

const ReviewsContext = createContext<ReviewsContextValue | null>(null);

function createReviewId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeInput(input: NewStudyReview): NewStudyReview {
  return {
    taskId: input.taskId.trim(),
    taskTitleSnapshot: input.taskTitleSnapshot.trim(),
    subjectIdSnapshot: normalizeOptional(input.subjectIdSnapshot),
    topicIdSnapshot: normalizeOptional(input.topicIdSnapshot),
    status: input.status,
    difficulty: input.difficulty,
    notes: normalizeOptional(input.notes),
  };
}

export function ReviewsProvider({ children }: React.PropsWithChildren) {
  const [reviews, setReviews] = useState<StudyReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const reviewsRef = useRef<StudyReview[]>([]);
  const isLoadedRef = useRef(false);
  const operationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const commitLoaded = useCallback((loaded: StudyReview[]) => {
    reviewsRef.current = loaded;
    setReviews(loaded);
    isLoadedRef.current = true;
  }, []);

  const commitError = useCallback((error: unknown) => {
    setLoadError(
      error instanceof Error
        ? error.message
        : 'Não foi possível carregar as revisões.',
    );
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    isLoadedRef.current = false;
    try {
      const loaded = await loadStudyReviews();
      commitLoaded(loaded);
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [commitError, commitLoaded]);

  useEffect(() => {
    let isMounted = true;
    loadStudyReviews()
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
      update: (current: StudyReview[]) => {
        next: StudyReview[];
        result: T;
      },
    ): Promise<T> => {
      const operation = operationQueueRef.current.then(async () => {
        if (!isLoadedRef.current) {
          throw new Error(
            'Aguarde o carregamento das revisões antes de salvar alterações.',
          );
        }

        const { next, result } = update(reviewsRef.current);
        await saveStudyReviews(next);
        reviewsRef.current = next;
        setReviews(next);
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

  const addReview = useCallback(
    async (input: NewStudyReview): Promise<StudyReview> => {
      const normalized = normalizeInput(input);
      if (!normalized.taskId || !normalized.taskTitleSnapshot) {
        throw new Error('Selecione uma atividade cadastrada para revisar.');
      }

      const now = new Date().toISOString();
      const created: StudyReview = {
        id: createReviewId(),
        ...normalized,
        completedCount: normalized.status === 'done' ? 1 : 0,
        lastReviewedAt: normalized.status === 'done' ? now : undefined,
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

  const updateReview = useCallback(
    async (id: string, changes: NewStudyReview) => {
      const normalized = normalizeInput(changes);
      if (!normalized.taskId || !normalized.taskTitleSnapshot) {
        throw new Error('Selecione uma atividade cadastrada para revisar.');
      }

      const now = new Date().toISOString();
      await mutate((current) => ({
        next: current.map((item) =>
          item.id === id
            ? {
                ...item,
                ...normalized,
                updatedAt: now,
              }
            : item,
        ),
        result: undefined,
      }));
    },
    [mutate],
  );

  const updateReviewStatus = useCallback(
    async (id: string, status: ReviewStatus) => {
      const now = new Date().toISOString();
      await mutate((current) => ({
        next: current.map((item) => {
          if (item.id !== id) return item;
          const shouldRecordInitialPass =
            status === 'done' && item.completedCount === 0;
          return {
            ...item,
            status,
            completedCount: shouldRecordInitialPass ? 1 : item.completedCount,
            lastReviewedAt: shouldRecordInitialPass ? now : item.lastReviewedAt,
            updatedAt: now,
          };
        }),
        result: undefined,
      }));
    },
    [mutate],
  );

  const updateReviewDifficulty = useCallback(
    async (id: string, difficulty: ReviewDifficulty) => {
      await mutate((current) => ({
        next: current.map((item) =>
          item.id === id
            ? {
                ...item,
                difficulty,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
        result: undefined,
      }));
    },
    [mutate],
  );

  const recordReviewPass = useCallback(
    async (id: string) => {
      const now = new Date().toISOString();
      await mutate((current) => ({
        next: current.map((item) =>
          item.id === id
            ? {
                ...item,
                completedCount: item.completedCount + 1,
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

  const deleteReview = useCallback(
    async (id: string) => {
      await mutate((current) => ({
        next: current.filter((item) => item.id !== id),
        result: undefined,
      }));
    },
    [mutate],
  );

  const value = useMemo<ReviewsContextValue>(
    () => ({
      reviews,
      isLoading,
      loadError,
      reload,
      addReview,
      updateReview,
      updateReviewStatus,
      updateReviewDifficulty,
      recordReviewPass,
      deleteReview,
    }),
    [
      reviews,
      isLoading,
      loadError,
      reload,
      addReview,
      updateReview,
      updateReviewStatus,
      updateReviewDifficulty,
      recordReviewPass,
      deleteReview,
    ],
  );

  return (
    <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>
  );
}

export function useReviews() {
  const context = useContext(ReviewsContext);
  if (!context) {
    throw new Error('useReviews must be used inside ReviewsProvider.');
  }
  return context;
}
