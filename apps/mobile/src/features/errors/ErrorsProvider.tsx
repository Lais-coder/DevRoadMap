import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { StudyTrack } from '../tracks/trackTypes';
import {
  applyReviewResult,
  completeCorrection as finishCorrection,
  createId,
  getMissingCorrectionFields,
  needsCorrection,
} from './errorSchedule';
import {
  loadErrorQuestions,
  loadMonthlyGoals,
  saveErrorQuestions,
  saveMonthlyGoals,
} from './errorStorage';
import type {
  ErrorCorrection,
  ErrorQuestion,
  MasteryCriteria,
  MonthlyGoal,
  NewErrorQuestion,
  ReviewResult,
} from './errorTypes';

interface ErrorsContextValue {
  errors: ErrorQuestion[];
  goals: MonthlyGoal[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  addError: (input: NewErrorQuestion) => Promise<ErrorQuestion>;
  updateError: (id: string, changes: NewErrorQuestion) => Promise<void>;
  /**
   * Salva o diagnóstico e a correção. Com `complete`, exige todos os passos e,
   * se a questão estiver pendente ou recorrente, inicia o ciclo de revisões.
   */
  saveCorrection: (
    id: string,
    correction: ErrorCorrection,
    complete: boolean,
  ) => Promise<void>;
  recordReview: (
    id: string,
    reviewId: string,
    result: ReviewResult,
    mastery: MasteryCriteria,
  ) => Promise<void>;
  updateMastery: (id: string, mastery: MasteryCriteria) => Promise<void>;
  deleteError: (id: string) => Promise<void>;
  /** Troca os vínculos das questões depois de importar as disciplinas. */
  updateLinks: (
    relink: (question: ErrorQuestion) => ErrorQuestion,
  ) => Promise<void>;
  addGoal: (track: StudyTrack, month: string, text: string) => Promise<void>;
  toggleGoal: (id: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
}

interface Snapshot {
  errors: ErrorQuestion[];
  goals: MonthlyGoal[];
}

const EMPTY: Snapshot = { errors: [], goals: [] };

const ErrorsContext = createContext<ErrorsContextValue | null>(null);

function normalizeOptionalText(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeInput(input: NewErrorQuestion): NewErrorQuestion {
  const title = input.title.trim();
  if (!title) {
    throw new Error('Informe a questão ou o resumo do erro.');
  }
  return {
    title,
    kind: input.kind,
    source: normalizeOptionalText(input.source),
    track: input.track,
    subjectId: normalizeOptionalText(input.subjectId),
    topicId: normalizeOptionalText(input.topicId),
    contentLabel: normalizeOptionalText(input.contentLabel),
    category: input.category,
    studyLink: normalizeOptionalText(input.studyLink),
  };
}

function normalizeCorrection(input: ErrorCorrection): ErrorCorrection {
  return {
    category: input.category,
    contentLabel: normalizeOptionalText(input.contentLabel),
    mistakeNotes: normalizeOptionalText(input.mistakeNotes),
    correctionNotes: normalizeOptionalText(input.correctionNotes),
    theoryReviewed: input.theoryReviewed,
    learningNotes: normalizeOptionalText(input.learningNotes),
    preventionNotes: normalizeOptionalText(input.preventionNotes),
  };
}

async function loadSnapshot(): Promise<Snapshot> {
  const [errors, goals] = await Promise.all([
    loadErrorQuestions(),
    loadMonthlyGoals(),
  ]);
  return { errors, goals };
}

export function ErrorsProvider({ children }: React.PropsWithChildren) {
  const [snapshot, setSnapshot] = useState<Snapshot>(EMPTY);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const snapshotRef = useRef<Snapshot>(EMPTY);
  const isLoadedRef = useRef(false);
  const operationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const commitLoaded = useCallback((loaded: Snapshot) => {
    snapshotRef.current = loaded;
    setSnapshot(loaded);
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
      commitLoaded(await loadSnapshot());
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [commitError, commitLoaded]);

  useEffect(() => {
    let isMounted = true;
    loadSnapshot()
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
    (update: (current: Snapshot) => Snapshot): Promise<void> => {
      const operation = operationQueueRef.current.then(async () => {
        if (!isLoadedRef.current) {
          throw new Error(
            'Aguarde o carregamento do caderno de erros antes de salvar alterações.',
          );
        }

        const current = snapshotRef.current;
        const next = update(current);
        if (next.errors !== current.errors) {
          await saveErrorQuestions(next.errors);
        }
        if (next.goals !== current.goals) await saveMonthlyGoals(next.goals);
        snapshotRef.current = next;
        setSnapshot(next);
      });

      operationQueueRef.current = operation.catch(() => undefined);
      return operation;
    },
    [],
  );

  const mutateQuestion = useCallback(
    (id: string, update: (question: ErrorQuestion) => ErrorQuestion) =>
      mutate((current) => ({
        ...current,
        errors: current.errors.map((item) =>
          item.id === id
            ? { ...update(item), updatedAt: new Date().toISOString() }
            : item,
        ),
      })),
    [mutate],
  );

  const addError = useCallback(
    async (input: NewErrorQuestion): Promise<ErrorQuestion> => {
      const now = new Date().toISOString();
      const draft: ErrorQuestion = {
        ...normalizeInput(input),
        id: createId(),
        number: 0,
        status: 'pending',
        theoryReviewed: false,
        reviews: [],
        canExplain: false,
        solvesSimilar: false,
        createdAt: now,
        updatedAt: now,
      };
      let created = draft;
      await mutate((current) => {
        const last = current.errors.reduce(
          (max, item) => Math.max(max, item.number),
          0,
        );
        created = { ...draft, number: last + 1 };
        return { ...current, errors: [created, ...current.errors] };
      });
      return created;
    },
    [mutate],
  );

  const updateError = useCallback(
    async (id: string, changes: NewErrorQuestion) => {
      const normalized = normalizeInput(changes);
      await mutateQuestion(id, (item) => ({ ...item, ...normalized }));
    },
    [mutateQuestion],
  );

  const saveCorrection = useCallback(
    async (id: string, correction: ErrorCorrection, complete: boolean) => {
      const normalized = normalizeCorrection(correction);
      await mutateQuestion(id, (item) => {
        const updated = { ...item, ...normalized };
        if (!complete) return updated;
        const missing = getMissingCorrectionFields(item, normalized);
        if (missing.length > 0) {
          throw new Error(`Para concluir, preencha: ${missing.join(', ')}.`);
        }
        return needsCorrection(item)
          ? finishCorrection(updated, new Date())
          : updated;
      });
    },
    [mutateQuestion],
  );

  const recordReview = useCallback(
    (
      id: string,
      reviewId: string,
      result: ReviewResult,
      mastery: MasteryCriteria,
    ) =>
      mutateQuestion(id, (item) =>
        applyReviewResult(item, reviewId, result, mastery, new Date()),
      ),
    [mutateQuestion],
  );

  const updateMastery = useCallback(
    (id: string, mastery: MasteryCriteria) =>
      mutateQuestion(id, (item) => ({ ...item, ...mastery })),
    [mutateQuestion],
  );

  const deleteError = useCallback(
    (id: string) =>
      mutate((current) => ({
        ...current,
        errors: current.errors.filter((item) => item.id !== id),
      })),
    [mutate],
  );

  const updateLinks = useCallback(
    (relink: (question: ErrorQuestion) => ErrorQuestion) =>
      mutate((current) => ({ ...current, errors: current.errors.map(relink) })),
    [mutate],
  );

  const addGoal = useCallback(
    async (track: StudyTrack, month: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) throw new Error('Escreva a meta antes de adicionar.');
      await mutate((current) => ({
        ...current,
        goals: [
          ...current.goals,
          { id: createId(), track, month, text: trimmed, done: false },
        ],
      }));
    },
    [mutate],
  );

  const toggleGoal = useCallback(
    (id: string) =>
      mutate((current) => ({
        ...current,
        goals: current.goals.map((goal) =>
          goal.id === id ? { ...goal, done: !goal.done } : goal,
        ),
      })),
    [mutate],
  );

  const deleteGoal = useCallback(
    (id: string) =>
      mutate((current) => ({
        ...current,
        goals: current.goals.filter((goal) => goal.id !== id),
      })),
    [mutate],
  );

  const value = useMemo<ErrorsContextValue>(
    () => ({
      ...snapshot,
      isLoading,
      loadError,
      reload,
      addError,
      updateError,
      saveCorrection,
      recordReview,
      updateMastery,
      deleteError,
      updateLinks,
      addGoal,
      toggleGoal,
      deleteGoal,
    }),
    [
      snapshot,
      isLoading,
      loadError,
      reload,
      addError,
      updateError,
      saveCorrection,
      recordReview,
      updateMastery,
      deleteError,
      updateLinks,
      addGoal,
      toggleGoal,
      deleteGoal,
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
