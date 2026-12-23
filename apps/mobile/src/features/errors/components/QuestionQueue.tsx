import { router } from 'expo-router';
import { View } from 'react-native';

import { getDateKey } from '../../tasks/taskTypes';
import { buildAgenda } from '../errorSchedule';
import type { ErrorQuestion } from '../errorTypes';
import { ErrorCard } from './ErrorCard';
import { ActionButton, SectionTitle } from './ErrorUi';
import { useQuestionModals } from './QuestionModals';

// Uma linha completa no desktop (três colunas).
const MAX_ITEMS = 3;

/** "Para hoje": revisões atrasadas, revisões do dia e questões sem correção. */
export function QuestionQueue({ errors }: { errors: ErrorQuestion[] }) {
  const { actions, modals } = useQuestionModals();
  const agenda = buildAgenda(errors, getDateKey(new Date()));
  const reviews = [...agenda.overdue, ...agenda.today].map(
    (item) => item.question,
  );
  const items = [...reviews, ...agenda.awaitingCorrection];
  const summary = [
    reviews.length > 0
      ? `${reviews.length} ${reviews.length === 1 ? 'revisão' : 'revisões'} para fazer`
      : '',
    agenda.awaitingCorrection.length > 0
      ? `${agenda.awaitingCorrection.length} ${agenda.awaitingCorrection.length === 1 ? 'questão' : 'questões'} sem correção`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');

  // Os modais ficam fora da condição: resolver o último item não pode
  // desmontar o modal no meio da ação.
  return (
    <>
      {items.length > 0 ? (
        <View className="gap-3">
          <SectionTitle title="Questões para hoje" subtitle={summary} />
          <View className="flex-row flex-wrap gap-3">
            {items.slice(0, MAX_ITEMS).map((item) => (
              <View key={item.id} className="min-w-[280px] flex-1">
                <ErrorCard
                  errorItem={item}
                  onOpen={() => actions.onOpen(item)}
                  onCorrect={() => actions.onCorrect(item)}
                  onReview={() => actions.onReview(item)}
                />
              </View>
            ))}
          </View>
          {items.length > MAX_ITEMS ? (
            <ActionButton
              label={`Ver todas (${items.length})`}
              variant="secondary"
              onPress={() => router.push('/reviews')}
            />
          ) : null}
        </View>
      ) : null}
      {modals}
    </>
  );
}
