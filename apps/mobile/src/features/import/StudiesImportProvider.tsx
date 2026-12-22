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
import { useErrors } from '../errors/ErrorsProvider';
import { loadLocalSubjects } from '../subjects/subjectStorage';
import { useSubjects } from '../subjects/SubjectsProvider';
import { loadLocalTasks } from '../tasks/taskStorage';
import { useTasks } from '../tasks/TasksProvider';
import {
  isAlreadyImported,
  isDismissedBy,
  markDismissed,
  markImported,
  relinkQuestion,
  selectOwnStudies,
  sendStudies,
  type LocalStudies,
} from './studiesImport';

interface StudiesImportContextValue {
  /** Ainda verificando o que há salvo neste aparelho. */
  isChecking: boolean;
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

/**
 * Oferece levar para a conta as disciplinas, conteúdos e atividades que o app
 * guardava só no aparelho. Nunca importa sem confirmação: o aparelho pode ter
 * sido usado por outra pessoa. A cópia local não é apagada.
 */
export function StudiesImportProvider({ children }: React.PropsWithChildren) {
  const { user } = useAuth();
  const userId = user?.id;
  const api = useApi();
  const { errors, isLoading: errorsLoading, updateLinks } = useErrors();
  const { reload: reloadSubjects } = useSubjects();
  const { reload: reloadTasks } = useTasks();
  const [state, setState] = useState<LocalState | null>(null);

  useEffect(() => {
    if (!userId) return;
    let isMounted = true;

    async function check(id: string): Promise<LocalState> {
      if (await isAlreadyImported()) return { local: null, isDismissed: false };
      const [snapshot, tasks, isDismissed] = await Promise.all([
        loadLocalSubjects(),
        loadLocalTasks(),
        isDismissedBy(id),
      ]);
      return { local: { ...snapshot, tasks }, isDismissed };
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
    if (!state?.local || errorsLoading) return null;
    const own = selectOwnStudies(state.local, errors);
    const total = own.subjects.length + own.topics.length + own.tasks.length;
    return total > 0 ? own : null;
  }, [errors, errorsLoading, state]);

  const importToAccount = useCallback(async () => {
    if (!pending || !userId) return;
    const ids = await sendStudies(api, pending);
    await updateLinks((question) => relinkQuestion(question, ids));
    await markImported(userId);
    await Promise.all([reloadSubjects(), reloadTasks()]);
    setState({ local: null, isDismissed: false });
  }, [api, pending, reloadSubjects, reloadTasks, updateLinks, userId]);

  const dismiss = useCallback(async () => {
    if (!userId) return;
    await markDismissed(userId);
    setState((current) => current && { ...current, isDismissed: true });
  }, [userId]);

  const value = useMemo<StudiesImportContextValue>(
    () => ({
      isChecking: state === null || errorsLoading,
      pending,
      isDismissed: state?.isDismissed ?? false,
      importToAccount,
      dismiss,
    }),
    [dismiss, errorsLoading, importToAccount, pending, state],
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
