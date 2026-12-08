import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { loadEssays, saveEssays } from './essayStorage';
import type { Essay, EssayArea, EssayStatus, NewEssay } from './essayTypes';

interface EssaysContextValue {
  essays: Essay[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  addEssay: (essay: NewEssay) => Promise<Essay>;
  updateEssay: (id: string, changes: NewEssay) => Promise<void>;
  updateEssayStatus: (id: string, status: EssayStatus) => Promise<void>;
  updateEssayArea: (id: string, area: EssayArea) => Promise<void>;
  deleteEssay: (id: string) => Promise<void>;
}

const EssaysContext = createContext<EssaysContextValue | null>(null);

function createEssayId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function EssaysProvider({ children }: React.PropsWithChildren) {
  const [essays, setEssays] = useState<Essay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const essaysRef = useRef<Essay[]>([]);
  const isLoadedRef = useRef(false);
  const operationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const commitLoaded = useCallback((loaded: Essay[]) => {
    essaysRef.current = loaded;
    setEssays(loaded);
    isLoadedRef.current = true;
  }, []);

  const commitError = useCallback((error: unknown) => {
    setLoadError(
      error instanceof Error
        ? error.message
        : 'Não foi possível carregar as redações.',
    );
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    isLoadedRef.current = false;
    try {
      const loaded = await loadEssays();
      commitLoaded(loaded);
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [commitError, commitLoaded]);

  useEffect(() => {
    let isMounted = true;
    loadEssays()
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
      update: (current: Essay[]) => { next: Essay[]; result: T },
    ): Promise<T> => {
      const operation = operationQueueRef.current.then(async () => {
        if (!isLoadedRef.current) {
          throw new Error('As redações ainda não foram carregadas.');
        }
        const { next, result } = update(essaysRef.current);
        await saveEssays(next);
        essaysRef.current = next;
        setEssays(next);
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

  const addEssay = useCallback(
    (newEssay: NewEssay) =>
      mutate((current) => {
        const now = new Date().toISOString();
        const created: Essay = {
          ...newEssay,
          id: createEssayId(),
          createdAt: now,
          updatedAt: now,
        };
        return {
          next: [created, ...current],
          result: created,
        };
      }),
    [mutate],
  );

  const updateEssay = useCallback(
    (id: string, changes: NewEssay) =>
      mutate((current) => {
        if (!current.some((essay) => essay.id === id)) {
          throw new Error('A redação que você tentou editar não foi encontrada.');
        }
        const now = new Date().toISOString();
        return {
          next: current.map((essay) =>
            essay.id === id ? { ...essay, ...changes, updatedAt: now } : essay,
          ),
          result: undefined,
        };
      }),
    [mutate],
  );

  const updateEssayStatus = useCallback(
    (id: string, status: EssayStatus) =>
      mutate((current) => {
        if (!current.some((essay) => essay.id === id)) {
          throw new Error('A redação que você tentou mover não foi encontrada.');
        }
        const now = new Date().toISOString();
        return {
          next: current.map((essay) =>
            essay.id === id ? { ...essay, status, updatedAt: now } : essay,
          ),
          result: undefined,
        };
      }),
    [mutate],
  );

  const updateEssayArea = useCallback(
    (id: string, area: EssayArea) =>
      mutate((current) => {
        if (!current.some((essay) => essay.id === id)) {
          throw new Error(
            'A redação que você tentou atualizar não foi encontrada.',
          );
        }
        const now = new Date().toISOString();
        return {
          next: current.map((essay) =>
            essay.id === id ? { ...essay, area, updatedAt: now } : essay,
          ),
          result: undefined,
        };
      }),
    [mutate],
  );

  const deleteEssay = useCallback(
    (id: string) =>
      mutate((current) => ({
        next: current.filter((essay) => essay.id !== id),
        result: undefined,
      })),
    [mutate],
  );

  const value = useMemo(
    () => ({
      essays,
      isLoading,
      loadError,
      reload,
      addEssay,
      updateEssay,
      updateEssayStatus,
      updateEssayArea,
      deleteEssay,
    }),
    [
      essays,
      isLoading,
      loadError,
      reload,
      addEssay,
      updateEssay,
      updateEssayStatus,
      updateEssayArea,
      deleteEssay,
    ],
  );

  return (
    <EssaysContext.Provider value={value}>{children}</EssaysContext.Provider>
  );
}

export function useEssays() {
  const context = useContext(EssaysContext);
  if (!context) {
    throw new Error('useEssays deve ser usado dentro de EssaysProvider.');
  }
  return context;
}
