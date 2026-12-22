import { router } from 'expo-router';
import { RotateCw } from 'lucide-react-native';
import { View } from 'react-native';

import { Text } from '../../components/AppText';
import { ErrorCard } from '../errors/components/ErrorCard';
import {
  ActionButton,
  Card,
  SectionTitle,
  StatTile,
} from '../errors/components/ErrorUi';
import { NotebookPage } from '../errors/components/NotebookPage';
import { UnclassifiedNotice } from '../errors/components/UnclassifiedNotice';
import { useQuestionModals } from '../errors/components/QuestionModals';
import { buildAgenda } from '../errors/errorSchedule';
import { useErrors } from '../errors/ErrorsProvider';
import type { ErrorQuestion } from '../errors/errorTypes';
import { getDateKey } from '../tasks/taskTypes';
import { STUDY_TRACKS } from '../tracks/trackTypes';

/** Etapa 4: agenda de revisões das questões do caderno de erros. */
export function ReviewsScreen() {
  const { errors } = useErrors();
  const { actions, modals } = useQuestionModals();

  const agenda = buildAgenda(errors, getDateKey(new Date()));
  const sections: {
    title: string;
    subtitle: string;
    items: ErrorQuestion[];
  }[] = [
    {
      title: 'Atrasadas',
      subtitle:
        'Comece por aqui. As próximas revisões são reagendadas para manter o intervalo.',
      items: agenda.overdue.map((item) => item.question),
    },
    {
      title: 'Hoje',
      subtitle: 'Refaça sem consultar as respostas.',
      items: agenda.today.map((item) => item.question),
    },
    {
      title: 'Aguardando correção',
      subtitle: 'Entram no cronograma assim que a correção for concluída.',
      items: agenda.awaitingCorrection,
    },
    {
      title: 'Próximas',
      subtitle: 'Liberadas na data programada.',
      items: agenda.upcoming.map((item) => item.question),
    },
  ];
  const isEmpty = sections.every((section) => section.items.length === 0);

  return (
    <NotebookPage
      title="Revisões do dia"
      subtitle="O que refazer hoje, de todos os focos: 1, 7, 15 e 30 dias após a correção."
      icon={RotateCw}
      modals={modals}
    >
      <UnclassifiedNotice />
      <View className="flex-row flex-wrap gap-3">
        <StatTile label="Atrasadas" value={agenda.overdue.length} />
        <StatTile label="Para hoje" value={agenda.today.length} />
        <StatTile
          label="Aguardando correção"
          value={agenda.awaitingCorrection.length}
        />
        <StatTile label="Próximas" value={agenda.upcoming.length} />
      </View>

      {isEmpty ? (
        <Card className="items-center !p-8">
          <Text className="text-center text-base text-dev-text">
            Nenhuma revisão programada
          </Text>
          <Text className="max-w-[460px] text-center text-sm text-dev-textSecondary">
            As revisões são criadas sozinhas quando você conclui a correção de
            uma questão. O caderno de erros fica na página de cada foco:
          </Text>
          <View className="flex-row flex-wrap justify-center gap-2">
            {STUDY_TRACKS.map((track) => (
              <ActionButton
                key={track.id}
                label={track.label}
                variant="secondary"
                onPress={() => router.push(track.path)}
              />
            ))}
          </View>
        </Card>
      ) : (
        sections
          .filter((section) => section.items.length > 0)
          .map((section) => (
            <View key={section.title} className="gap-3">
              <SectionTitle title={section.title} subtitle={section.subtitle} />
              {section.items.map((item) => (
                <ErrorCard
                  key={item.id}
                  errorItem={item}
                  onOpen={() => actions.onOpen(item)}
                  onCorrect={() => actions.onCorrect(item)}
                  onReview={() => actions.onReview(item)}
                />
              ))}
            </View>
          ))
      )}
    </NotebookPage>
  );
}
