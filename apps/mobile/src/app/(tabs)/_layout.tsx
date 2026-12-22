import { ResponsiveAppLayout } from '../../components/ResponsiveAppLayout';
import { useAuth } from '../../features/auth/AuthProvider';
import { ErrorsProvider } from '../../features/errors/ErrorsProvider';
import { EssaysProvider } from '../../features/essays/EssaysProvider';
import { StudiesImportProvider } from '../../features/import/StudiesImportProvider';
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
    <ErrorsProvider key={user?.id}>
      <EssaysProvider>
        <SubjectsProvider>
          <TasksProvider>
            <StudiesImportProvider>
              <ResponsiveAppLayout />
            </StudiesImportProvider>
          </TasksProvider>
        </SubjectsProvider>
      </EssaysProvider>
    </ErrorsProvider>
  );
}
