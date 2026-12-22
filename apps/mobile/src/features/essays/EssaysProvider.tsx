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
import { createEssay, fetchEssays, patchEssay, removeEssay } from './essaysApi';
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

export function EssaysProvider({ children }: React.PropsWithChildren) {
  const api = useApi();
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

  useEffect(() => {
    let isMounted = true;
    fetchEssays(api)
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
      await enqueue(async () => commitLoaded(await fetchEssays(api)));
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [api, commitError, commitLoaded, enqueue]);

  /** Grava na API e só então atualiza a tela com a resposta. */
  const mutate = useCallback(
    <T,>(
      send: (current: Essay[]) => Promise<T>,
      update: (current: Essay[], result: T) => Essay[],
    ): Promise<T> =>
      enqueue(async () => {
        if (!isLoadedRef.current) {
          throw new Error('As redações ainda não foram carregadas.');
        }
        const result = await send(essaysRef.current);
        commitLoaded(update(essaysRef.current, result));
        return result;
      }),
    [commitLoaded, enqueue],
  );

  const addEssay = useCallback(
    (newEssay: NewEssay) =>
      mutate(
        () => createEssay(api, newEssay),
        (current, created) => [created, ...current],
      ),
    [api, mutate],
  );

  const patch = useCallback(
    async (id: string, changes: Partial<NewEssay>) => {
      await mutate(
        async (current) => {
          const essay = current.find((item) => item.id === id);
          if (!essay) {
            throw new Error(
              'A redação que você tentou editar não foi encontrada.',
            );
          }
          return patchEssay(api, id, { ...essay, ...changes });
        },
        (current, updated) =>
          current.map((essay) => (essay.id === id ? updated : essay)),
      );
    },
    [api, mutate],
  );

  const updateEssay = useCallback(
    (id: string, changes: NewEssay) => patch(id, changes),
    [patch],
  );

  const updateEssayStatus = useCallback(
    (id: string, status: EssayStatus) => patch(id, { status }),
    [patch],
  );

  const updateEssayArea = useCallback(
    (id: string, area: EssayArea) => patch(id, { area }),
    [patch],
  );

  const deleteEssay = useCallback(
    async (id: string) => {
      await mutate(
        () => removeEssay(api, id),
        (current) => current.filter((essay) => essay.id !== id),
      );
    },
    [api, mutate],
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
