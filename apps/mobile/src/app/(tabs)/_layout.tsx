import { ResponsiveAppLayout } from '../../components/ResponsiveAppLayout';
import { useAuth } from '../../features/auth/AuthProvider';
import { ErrorsProvider } from '../../features/errors/ErrorsProvider';
import { EssaysProvider } from '../../features/essays/EssaysProvider';
import { StudiesImportProvider } from '../../features/import/StudiesImportProvider';
import { SavedLinksProvider } from '../../features/links/SavedLinksProvider';
import { AccountSettingsSync } from '../../features/settings/AccountSettingsSync';
import { StudyTimerProvider } from '../../features/study-timer/StudyTimerProvider';
import { SubjectsProvider } from '../../features/subjects/SubjectsProvider';
import { TasksProvider } from '../../features/tasks/TasksProvider';

/**
 * Os Providers de estudo só existem com um usuário logado. A `key` com o id
 * do usuário faz o React desmontá-los no logout (ou na troca de conta),
 * descartando todo o estado em memória.
 */
export default function TabLayout() {
  const { user } = useAuth();

  return (
    <SubjectsProvider key={user?.id}>
      <AccountSettingsSync />
      <TasksProvider>
        <ErrorsProvider>
          <EssaysProvider>
            <StudiesImportProvider>
              <StudyTimerProvider>
                <SavedLinksProvider>
                  <ResponsiveAppLayout />
                </SavedLinksProvider>
              </StudyTimerProvider>
            </StudiesImportProvider>
          </EssaysProvider>
        </ErrorsProvider>
      </TasksProvider>
    </SubjectsProvider>
  );
}
