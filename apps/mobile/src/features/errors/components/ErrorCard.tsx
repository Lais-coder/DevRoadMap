import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { getDateKey } from '../../tasks/taskTypes';
import { STUDY_TRACK_MAP } from '../../tracks/trackTypes';
import {
  describeReviewDate,
  getNextReview,
  isMastered,
  needsCorrection,
} from '../errorSchedule';
import {
  ERROR_CATEGORY_MAP,
  ERROR_STATUS_MAP,
  REVIEW_STAGE_MAP,
  type ErrorQuestion,
} from '../errorTypes';
import { ActionButton, Badge, Card } from './ErrorUi';
import { ReviewProgress } from './ReviewProgress';

/** Cartão da questão, com a próxima ação que ela pede. */
export function ErrorCard({
  errorItem,
  showStatus = true,
  onOpen,
  onCorrect,
  onReview,
}: {
  errorItem: ErrorQuestion;
  showStatus?: boolean;
  onOpen?: () => void;
  onCorrect: () => void;
  onReview: () => void;
}) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const today = getDateKey(new Date());
  const status = ERROR_STATUS_MAP[errorItem.status];
  const category = errorItem.category
    ? ERROR_CATEGORY_MAP[errorItem.category]
    : undefined;
  const subject = subjects.find((item) => item.id === errorItem.subjectId);
  const content =
    topics.find((item) => item.id === errorItem.topicId)?.title ??
    errorItem.contentLabel;
  const review = getNextReview(errorItem);
  const isDue = review !== undefined && review.scheduledDate <= today;

  const nextStep = review
    ? `${REVIEW_STAGE_MAP[review.stage].title} · ${describeReviewDate(review.scheduledDate, today)}`
    : needsCorrection(errorItem)
      ? 'Aguardando correção'
      : isMastered(errorItem)
        ? 'Conteúdo dominado'
        : 'Falta confirmar o critério de domínio';

  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir questão ${errorItem.number}: ${errorItem.title}`}
        disabled={!onOpen}
        onPress={onOpen}
        className="gap-2 active:opacity-80"
      >
        <View className="flex-row flex-wrap items-center gap-1.5">
          <Text className="text-xs text-dev-textSecondary">
            Nº {errorItem.number}
          </Text>
          {showStatus ? (
            <Badge label={status.label} color={status.color} />
          ) : null}
          <Badge
            label={category?.label ?? 'Sem diagnóstico'}
            color={category?.color ?? colors.textSecondary}
          />
          {subject ? <Badge label={subject.name} color={subject.color} /> : null}
          {errorItem.track ? (
            <Badge
              label={STUDY_TRACK_MAP[errorItem.track].label}
              color={STUDY_TRACK_MAP[errorItem.track].color}
            />
          ) : null}
        </View>
        <Text className="text-sm text-dev-text" numberOfLines={3}>
          {errorItem.title}
        </Text>
        {content || errorItem.source ? (
          <Text className="text-xs text-dev-textSecondary" numberOfLines={1}>
            {[content, errorItem.source].filter(Boolean).join(' · ')}
          </Text>
        ) : null}
        <ReviewProgress errorItem={errorItem} />
      </Pressable>
      <View className="flex-row flex-wrap items-center justify-between gap-2 border-t border-dev-border/70 pt-3">
        <Text className="min-w-[140px] flex-1 text-xs text-dev-textSecondary">
          {nextStep}
        </Text>
        {needsCorrection(errorItem) ? (
          <ActionButton
            label="Corrigir"
            variant="secondary"
            onPress={onCorrect}
          />
        ) : isDue ? (
          <ActionButton label="Revisar" onPress={onReview} />
        ) : null}
      </View>
    </Card>
  );
}
