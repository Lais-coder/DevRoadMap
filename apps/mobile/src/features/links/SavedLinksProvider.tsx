import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useApi } from '../auth/useApi';
import {
  createSavedLink,
  fetchSavedLinks,
  patchSavedLink,
  removeSavedLink,
} from './linksApi';
import type { NewSavedLink, SavedLink } from './linkTypes';

interface SavedLinksContextValue {
  links: SavedLink[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  addLink: (link: NewSavedLink) => Promise<void>;
  updateLink: (id: string, link: NewSavedLink) => Promise<void>;
  deleteLink: (id: string) => Promise<void>;
}

const SavedLinksContext = createContext<SavedLinksContextValue | null>(null);

/** Links salvos de todos os focos. A tela só muda depois da resposta da API. */
export function SavedLinksProvider({ children }: React.PropsWithChildren) {
  const api = useApi();
  const [links, setLinks] = useState<SavedLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const commitLoaded = useCallback((loaded: SavedLink[]) => {
    setLinks(loaded);
    setLoadError(null);
  }, []);

  const commitError = useCallback((error: unknown) => {
    setLoadError(
      error instanceof Error
        ? error.message
        : 'Não foi possível carregar os links.',
    );
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchSavedLinks(api)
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

  const reload = useCallback(async () => {
    setIsLoading(true);
    try {
      commitLoaded(await fetchSavedLinks(api));
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [api, commitError, commitLoaded]);

  const addLink = useCallback(
    async (link: NewSavedLink) => {
      const created = await createSavedLink(api, link);
      setLinks((current) => [created, ...current]);
    },
    [api],
  );

  const updateLink = useCallback(
    async (id: string, link: NewSavedLink) => {
      const updated = await patchSavedLink(api, id, link);
      setLinks((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
    },
    [api],
  );

  const deleteLink = useCallback(
    async (id: string) => {
      await removeSavedLink(api, id);
      setLinks((current) => current.filter((item) => item.id !== id));
    },
    [api],
  );

  const value = useMemo(
    () => ({
      links,
      isLoading,
      loadError,
      reload,
      addLink,
      updateLink,
      deleteLink,
    }),
    [links, isLoading, loadError, reload, addLink, updateLink, deleteLink],
  );

  return (
    <SavedLinksContext.Provider value={value}>
      {children}
    </SavedLinksContext.Provider>
  );
}

export function useSavedLinks() {
  const context = useContext(SavedLinksContext);
  if (!context) {
    throw new Error(
      'useSavedLinks deve ser usado dentro de SavedLinksProvider.',
    );
  }
  return context;
}
