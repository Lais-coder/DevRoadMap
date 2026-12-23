import { View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { needsCorrection } from '../errorSchedule';
import { REVIEW_STAGES, type ErrorQuestion } from '../errorTypes';

/** Quatro pontos do ciclo atual: 1, 7, 15 e 30 dias. */
export function ReviewProgress({ errorItem }: { errorItem: ErrorQuestion }) {
  const { colors } = useTheme();
  if (needsCorrection(errorItem) || errorItem.reviews.length === 0) return null;

  const cycle = Math.max(...errorItem.reviews.map((item) => item.cycle));
  const done = new Set(
    errorItem.reviews
      .filter((item) => item.cycle === cycle && item.result === 'success')
      .map((item) => item.stage),
  );

  return (
    <View
      accessible
      accessibilityLabel={`${done.size} de ${REVIEW_STAGES.length} revisões concluídas`}
      className="flex-row items-center gap-3"
    >
      {REVIEW_STAGES.map((stage) => {
        const isDone = done.has(stage.id);
        return (
          <View key={stage.id} className="flex-row items-center gap-1.5">
            <View
              className="h-2.5 w-2.5 rounded-full border"
              style={{
                borderColor: isDone ? colors.primary : colors.textSecondary,
                backgroundColor: isDone ? colors.primary : 'transparent',
              }}
            />
            <Text
              className={`text-[11px] ${isDone ? 'text-dev-text' : 'text-dev-textSecondary'}`}
            >
              {stage.days}d
            </Text>
          </View>
        );
      })}
    </View>
  );
}
