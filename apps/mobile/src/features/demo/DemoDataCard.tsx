import { useState } from 'react';
import { View } from 'react-native';

import { Text } from '../../components/AppText';
import { useApi, type Api } from '../auth/useApi';
import {
  ActionButton,
  SectionTitle,
  showActionError,
} from '../errors/components/ErrorUi';
import { removeGoal, removeQuestion } from '../errors/errorsApi';
import { useErrors } from '../errors/ErrorsProvider';
import { removeEssay } from '../essays/essaysApi';
import { useEssays } from '../essays/EssaysProvider';
import { sendStudies } from '../import/studiesImport';
import { removeSubject } from '../subjects/subjectsApi';
import { useSubjects } from '../subjects/SubjectsProvider';
import { removeTask } from '../tasks/tasksApi';
import { useTasks } from '../tasks/TasksProvider';
import { buildDemoData, type DemoData } from './demoData';

/**
 * Remove só os exemplos; os dados da pessoa são preservados. Reenviá-los
 * devolve os ids que eles têm na conta, sem duplicar.
 */
async function removeDemoData(api: Api, demo: DemoData) {
  const ids = await sendStudies(api, demo);
  const removeAll = (
    items: Record<string, string>,
    remove: (api: Api, id: string) => Promise<unknown>,
  ) => Promise.all(Object.values(items).map((id) => remove(api, id)));

  await Promise.all([
    removeAll(ids.tasks, removeTask),
    removeAll(ids.questions, removeQuestion),
    removeAll(ids.essays, removeEssay),
    removeAll(ids.goals, removeGoal),
  ]);
  await removeAll(ids.subjects, removeSubject);
}

/** Só em desenvolvimento: enche o app para avaliar as telas com conteúdo. */
export function DemoDataCard() {
  const api = useApi();
  const { errors, reload: reloadErrors } = useErrors();
  const { reload: reloadSubjects } = useSubjects();
  const { reload: reloadTasks } = useTasks();
  const { reload: reloadEssays } = useEssays();
  const [isBusy, setIsBusy] = useState(false);
  // Na conta, os exemplos têm outros ids: são reconhecidos pelo enunciado.
  const [demoTitles] = useState(
    () => new Set(buildDemoData(new Date()).questions.map((q) => q.title)),
  );
  const hasDemo = errors.some((item) => demoTitles.has(item.title));

  async function apply(keep: boolean) {
    setIsBusy(true);
    try {
      const demo = buildDemoData(new Date());
      await removeDemoData(api, demo);
      if (keep) await sendStudies(api, demo);
      await Promise.all([
        reloadErrors(),
        reloadSubjects(),
        reloadTasks(),
        reloadEssays(),
      ]);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <View className="gap-3 rounded-2xl border border-dev-border bg-dev-secondary/45 p-4">
      <SectionTitle
        title="Dados de exemplo (desenvolvimento)"
        subtitle="Preenche o app para você ver as telas com conteúdo."
      />
      <Text className="text-xs leading-5 text-dev-textSecondary">
        {hasDemo
          ? 'Os dados de exemplo estão carregados. Recarregar desfaz as mudanças feitas neles.'
          : 'Seus próprios registros são mantidos.'}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        <ActionButton
          label={hasDemo ? 'Recarregar exemplos' : 'Carregar dados de exemplo'}
          variant={hasDemo ? 'secondary' : 'primary'}
          disabled={isBusy}
          onPress={() => void apply(true)}
        />
        {hasDemo ? (
          <ActionButton
            label="Remover dados de exemplo"
            variant="danger"
            disabled={isBusy}
            onPress={() => void apply(false)}
          />
        ) : null}
      </View>
    </View>
  );
}
