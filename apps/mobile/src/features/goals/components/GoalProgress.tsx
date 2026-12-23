import { View } from 'react-native';

import type { MonthlyGoal } from '../../errors/errorTypes';

export function describeGoalProgress(goals: MonthlyGoal[]) {
  if (goals.length === 0) return 'Nenhuma meta definida';
  const done = goals.filter((goal) => goal.done).length;
  return `${done} de ${goals.length} ${goals.length === 1 ? 'concluída' : 'concluídas'}`;
}

export function GoalProgress({ goals }: { goals: MonthlyGoal[] }) {
  const done = goals.filter((goal) => goal.done).length;
  const percent =
    goals.length > 0 ? Math.round((done / goals.length) * 100) : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Metas concluídas: ${percent}%`}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      className="h-2 overflow-hidden rounded-full bg-dev-secondary"
    >
      <View
        className="h-full rounded-full bg-dev-primary"
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
