import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  ActionButton,
  SectionTitle,
  showActionError,
} from '../errors/components/ErrorUi';
import {
  loadErrorQuestions,
  loadMonthlyGoals,
  saveErrorQuestions,
  saveMonthlyGoals,
} from '../errors/errorStorage';
import { useErrors } from '../errors/ErrorsProvider';
import { loadEssays, saveEssays } from '../essays/essayStorage';
import { useEssays } from '../essays/EssaysProvider';
import {
  loadSubjectsSnapshot,
  saveSubjectsSnapshot,
} from '../subjects/subjectStorage';
import { useSubjects } from '../subjects/SubjectsProvider';
import { loadStudyTasks, saveStudyTasks } from '../tasks/taskStorage';
import { useTasks } from '../tasks/TasksProvider';
import { buildDemoData, isDemoItem, type DemoData } from './demoData';

const EMPTY: DemoData = {
  subjects: [],
  topics: [],
  tasks: [],
  essays: [],
  questions: [],
  goals: [],
};

/** Troca só os registros de exemplo; os dados da pessoa são preservados. */
async function replaceDemoData(demo: DemoData) {
  const [snapshot, tasks, essays, questions, goals] = await Promise.all([
    loadSubjectsSnapshot(),
    loadStudyTasks(),
    loadEssays(),
    loadErrorQuestions(),
    loadMonthlyGoals(),
  ]);
  const own = <T extends { id: string }>(items: T[]) =>
    items.filter((item) => !isDemoItem(item));
  const ownQuestions = own(questions);
  const lastNumber = ownQuestions.reduce(
    (max, item) => Math.max(max, item.number),
    0,
  );

  await saveSubjectsSnapshot({
    subjects: [...own(snapshot.subjects), ...demo.subjects],
    topics: [...own(snapshot.topics), ...demo.topics],
  });
  await saveStudyTasks([...own(tasks), ...demo.tasks]);
  await saveEssays([...own(essays), ...demo.essays]);
  await saveErrorQuestions([
    ...demo.questions.map((item) => ({
      ...item,
      number: item.number + lastNumber,
    })),
    ...ownQuestions,
  ]);
  await saveMonthlyGoals([...own(goals), ...demo.goals]);
}

/** Só em desenvolvimento: enche o app para avaliar as telas com conteúdo. */
export function DemoDataCard() {
  const { errors, reload: reloadErrors } = useErrors();
  const { reload: reloadSubjects } = useSubjects();
  const { reload: reloadTasks } = useTasks();
  const { reload: reloadEssays } = useEssays();
  const [isBusy, setIsBusy] = useState(false);
  const hasDemo = errors.some(isDemoItem);

  async function apply(demo: DemoData) {
    setIsBusy(true);
    try {
      await replaceDemoData(demo);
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
          onPress={() => void apply(buildDemoData(new Date()))}
        />
        {hasDemo ? (
          <ActionButton
            label="Remover dados de exemplo"
            variant="danger"
            disabled={isBusy}
            onPress={() => void apply(EMPTY)}
          />
        ) : null}
      </View>
    </View>
  );
}
