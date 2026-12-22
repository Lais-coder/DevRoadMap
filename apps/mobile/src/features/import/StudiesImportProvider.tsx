import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useAuth } from '../auth/AuthProvider';
import { useApi } from '../auth/useApi';
import { loadLocalGoals, loadLocalQuestions } from '../errors/errorStorage';
import { useErrors } from '../errors/ErrorsProvider';
import { useEssays } from '../essays/EssaysProvider';
import { loadLocalEssays } from '../essays/essayStorage';
import { loadLocalSubjects } from '../subjects/subjectStorage';
import { useSubjects } from '../subjects/SubjectsProvider';
import { loadLocalTasks } from '../tasks/taskStorage';
import { useTasks } from '../tasks/TasksProvider';
import {
  EMPTY_STUDIES,
  isAlreadyImported,
  isDismissedBy,
  markDismissed,
  markImported,
  selectOwnStudies,
  sendStudies,
  type LocalStudies,
} from './studiesImport';

interface StudiesImportContextValue {
  /** Dados antigos deste aparelho que nenhuma conta importou. */
  pending: LocalStudies | null;
  isDismissed: boolean;
  importToAccount: () => Promise<void>;
  dismiss: () => Promise<void>;
}

const StudiesImportContext = createContext<StudiesImportContextValue | null>(
  null,
);

interface LocalState {
  local: LocalStudies | null;
  isDismissed: boolean;
}

async function readLocalStudies(): Promise<LocalStudies> {
  const [hasStudies, hasNotebook] = await Promise.all([
    isAlreadyImported('studies'),
    isAlreadyImported('notebook'),
  ]);
  const studies = hasStudies
    ? null
    : { ...(await loadLocalSubjects()), tasks: await loadLocalTasks() };
  const notebook = hasNotebook
    ? null
    : {
        questions: await loadLocalQuestions(),
        essays: await loadLocalEssays(),
        goals: await loadLocalGoals(),
      };
  return { ...EMPTY_STUDIES, ...studies, ...notebook };
}

/**
 * Oferece levar para a conta os estudos que o app guardava só no aparelho.
 * Nunca importa sem confirmação: o aparelho pode ter sido usado por outra
 * pessoa. A cópia local não é apagada.
 */
export function StudiesImportProvider({ children }: React.PropsWithChildren) {
  const { user } = useAuth();
  const userId = user?.id;
  const api = useApi();
  const { reload: reloadErrors } = useErrors();
  const { reload: reloadEssays } = useEssays();
  const { reload: reloadSubjects } = useSubjects();
  const { reload: reloadTasks } = useTasks();
  const [state, setState] = useState<LocalState | null>(null);

  useEffect(() => {
    if (!userId) return;
    let isMounted = true;

    async function check(id: string): Promise<LocalState> {
      const [local, isDismissed] = await Promise.all([
        readLocalStudies(),
        isDismissedBy(id),
      ]);
      return { local, isDismissed };
    }

    check(userId)
      // Dados locais ilegíveis não podem impedir o uso da conta.
      .catch((): LocalState => ({ local: null, isDismissed: false }))
      .then((next) => {
        if (isMounted) setState(next);
      });
    return () => {
      isMounted = false;
    };
  }, [userId]);

  const pending = useMemo(() => {
    if (!state?.local) return null;
    const own = selectOwnStudies(state.local);
    return Object.values(own).some((items) => items.length > 0) ? own : null;
  }, [state]);

  const importToAccount = useCallback(async () => {
    if (!pending || !userId) return;
    await sendStudies(api, pending);
    await markImported(userId);
    await Promise.all([
      reloadSubjects(),
      reloadTasks(),
      reloadErrors(),
      reloadEssays(),
    ]);
    setState({ local: null, isDismissed: false });
  }, [
    api,
    pending,
    reloadErrors,
    reloadEssays,
    reloadSubjects,
    reloadTasks,
    userId,
  ]);

  const dismiss = useCallback(async () => {
    if (!userId) return;
    await markDismissed(userId);
    setState((current) => current && { ...current, isDismissed: true });
  }, [userId]);

  const value = useMemo<StudiesImportContextValue>(
    () => ({
      pending,
      isDismissed: state?.isDismissed ?? false,
      importToAccount,
      dismiss,
    }),
    [dismiss, importToAccount, pending, state],
  );

  return (
    <StudiesImportContext.Provider value={value}>
      {children}
    </StudiesImportContext.Provider>
  );
}

export function useStudiesImport() {
  const context = useContext(StudiesImportContext);
  if (!context) {
    throw new Error(
      'useStudiesImport deve ser usado dentro de StudiesImportProvider.',
    );
  }
  return context;
}
