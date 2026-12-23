import { router } from 'expo-router';
import { View } from 'react-native';

import { formatMonthTitle } from '../../calendar/calendarUtils';
import {
  ActionButton,
  Card,
  CheckRow,
  EmptyText,
  SectionTitle,
  showActionError,
} from '../../errors/components/ErrorUi';
import { useErrors } from '../../errors/ErrorsProvider';
import { getDateKey } from '../../tasks/taskTypes';
import { STUDY_TRACK_MAP, type StudyTrack } from '../../tracks/trackTypes';
import { describeGoalProgress, GoalProgress } from './GoalProgress';

/** Metas do mês atual de um foco. Criar e excluir fica em "Metas de estudos". */
export function TrackGoalsCard({ track }: { track: StudyTrack }) {
  const { goals, toggleGoal } = useErrors();
  const now = new Date();
  const monthKey = getDateKey(now).slice(0, 7);
  // Metas antigas, sem foco, valem para todos.
  const items = goals
    .filter(
      (goal) =>
        goal.month === monthKey && (!goal.track || goal.track === track),
    )
    .sort((a, b) => Number(a.done) - Number(b.done));

  return (
    <Card>
      <SectionTitle
        title={`Metas de ${formatMonthTitle(now)}`}
        subtitle={describeGoalProgress(items)}
      />
      {items.length === 0 ? (
        <EmptyText>
          {`Defina o que você quer alcançar em ${STUDY_TRACK_MAP[track].label} neste mês.`}
        </EmptyText>
      ) : (
        <>
          <GoalProgress goals={items} />
          <View className="gap-1.5">
            {items.map((goal) => (
              <CheckRow
                key={goal.id}
                label={goal.track ? goal.text : `${goal.text} (geral)`}
                checked={goal.done}
                onToggle={() => {
                  toggleGoal(goal.id).catch(showActionError);
                }}
              />
            ))}
          </View>
        </>
      )}
      <View className="flex-row">
        <ActionButton
          label={items.length === 0 ? 'Criar meta' : 'Gerenciar metas'}
          variant="secondary"
          onPress={() => router.push({ pathname: '/goals', params: { track } })}
        />
      </View>
    </Card>
  );
}
