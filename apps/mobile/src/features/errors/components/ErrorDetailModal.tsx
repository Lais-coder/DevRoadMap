import { ExternalLink, Pencil, Trash2 } from 'lucide-react-native';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { openSafeStudyLink } from '../../tasks/studyLink';
import { getDateKey } from '../../tasks/taskTypes';
import {
  countRecurrences,
  describeReviewDate,
  getNextReview,
  isMastered,
  needsCorrection,
} from '../errorSchedule';
import { useErrors } from '../ErrorsProvider';
import {
  ERROR_CATEGORY_MAP,
  ERROR_KIND_MAP,
  ERROR_STATUS_MAP,
  REVIEW_STAGE_MAP,
  type ErrorQuestion,
} from '../errorTypes';
import { CorrectionNotes } from './CorrectionNotes';
import {
  ActionButton,
  Badge,
  CheckRow,
  formatIsoDate,
  ModalHeader,
  ModalPanel,
  SectionTitle,
  showActionError,
} from './ErrorUi';

interface ErrorDetailModalProps {
  errorItem: ErrorQuestion;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCorrect: () => void;
  onReview: () => void;
}

export function ErrorDetailModal({
  errorItem,
  onClose,
  onEdit,
  onDelete,
  onCorrect,
  onReview,
}: ErrorDetailModalProps) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const { updateMastery } = useErrors();
  const { width } = useWindowDimensions();
  const isWide = width >= 760;

  const today = getDateKey(new Date());
  const status = ERROR_STATUS_MAP[errorItem.status];
  const category = errorItem.category
    ? ERROR_CATEGORY_MAP[errorItem.category]
    : undefined;
  const subject = subjects.find((item) => item.id === errorItem.subjectId);
  const content =
    topics.find((item) => item.id === errorItem.topicId)?.title ??
    errorItem.contentLabel;
  const nextReview = getNextReview(errorItem);
  const isDue = nextReview !== undefined && nextReview.scheduledDate <= today;
  const recurrences = countRecurrences(errorItem);
  const canConfirmMastery = errorItem.status === 'recovered';
  const { canExplain, solvesSimilar } = errorItem;

  function saveMastery(next: { canExplain: boolean; solvesSimilar: boolean }) {
    updateMastery(errorItem.id, next).catch(showActionError);
  }

  const panel = 'gap-3 rounded-2xl border border-dev-border bg-dev-secondary/45 p-4';

  return (
    <AnimatedModal visible onRequestClose={onClose}>
      <ModalPanel className="w-full max-w-[1040px] overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
        <ModalHeader
          title={`Questão nº ${errorItem.number}`}
          subtitle={`${status.label}: ${status.description}`}
          onClose={onClose}
        />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className={`gap-5 p-5 ${isWide ? 'flex-row items-start' : ''}`}>
            <View className={`min-w-0 gap-5 ${isWide ? 'flex-1' : ''}`}>
              <View className="gap-2.5">
                <Text className="text-xl text-dev-text">
                  {errorItem.title}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  <Badge label={status.label} color={status.color} />
                  <Badge
                    label={ERROR_KIND_MAP[errorItem.kind].label}
                    color={colors.textSecondary}
                  />
                  <Badge
                    label={category?.label ?? 'Sem diagnóstico'}
                    color={category?.color ?? colors.textSecondary}
                  />
                  {subject ? (
                    <Badge label={subject.name} color={subject.color} />
                  ) : null}
                </View>
                <Text className="text-xs text-dev-textSecondary">
                  {[
                    content,
                    errorItem.source,
                    `Registrada em ${formatIsoDate(errorItem.createdAt)}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>

              <View className={panel}>
                <SectionTitle title="Correção e aprendizado" />
                <CorrectionNotes errorItem={errorItem} />
                <ActionButton
                  label={
                    needsCorrection(errorItem)
                      ? 'Fazer correção'
                      : 'Editar correção'
                  }
                  variant={needsCorrection(errorItem) ? 'primary' : 'secondary'}
                  onPress={onCorrect}
                />
              </View>

              {errorItem.studyLink ? (
                <ActionButton
                  label="Abrir questão"
                  variant="secondary"
                  icon={<ExternalLink color={colors.text} size={15} />}
                  onPress={() => {
                    openSafeStudyLink(errorItem.studyLink!).catch(
                      showActionError,
                    );
                  }}
                />
              ) : null}
            </View>

            <View className={isWide ? 'w-[330px] gap-4' : 'gap-4'}>
              <View className={panel}>
                <SectionTitle
                  title="Revisões"
                  subtitle={
                    recurrences > 0
                      ? `Erro repetido ${recurrences}x`
                      : undefined
                  }
                />
                {errorItem.reviews.length === 0 ? (
                  <Text className="text-sm text-dev-textSecondary">
                    {needsCorrection(errorItem)
                      ? 'O cronograma de 1, 7, 15 e 30 dias começa quando a correção for concluída.'
                      : 'Nenhuma revisão programada.'}
                  </Text>
                ) : (
                  errorItem.reviews.map((review) => {
                    const stage = REVIEW_STAGE_MAP[review.stage];
                    return (
                      <View key={review.id} className="gap-0.5">
                        <Text className="text-sm text-dev-text">
                          {stage.label} · {stage.title}
                        </Text>
                        <Text className="text-xs text-dev-textSecondary">
                          {review.completedAt
                            ? `${review.result === 'success' ? stage.successLabel : stage.failLabel} em ${formatIsoDate(review.completedAt)}`
                            : describeReviewDate(review.scheduledDate, today)}
                        </Text>
                      </View>
                    );
                  })
                )}
                {isDue ? (
                  <ActionButton label="Fazer revisão" onPress={onReview} />
                ) : null}
              </View>

              <View className={panel}>
                <SectionTitle
                  title={
                    isMastered(errorItem)
                      ? 'Conteúdo dominado nesta questão'
                      : 'Critério de domínio'
                  }
                  subtitle={
                    canConfirmMastery
                      ? 'Sem consultar materiais. Vale após a última revisão.'
                      : 'Disponível quando a questão for recuperada.'
                  }
                />
                <CheckRow
                  label="Consigo explicar o conceito"
                  checked={canExplain}
                  disabled={!canConfirmMastery}
                  onToggle={() =>
                    saveMastery({ canExplain: !canExplain, solvesSimilar })
                  }
                />
                <CheckRow
                  label="Resolvo questões semelhantes"
                  checked={solvesSimilar}
                  disabled={!canConfirmMastery}
                  onToggle={() =>
                    saveMastery({ canExplain, solvesSimilar: !solvesSimilar })
                  }
                />
              </View>

              <View className="flex-row flex-wrap gap-2.5">
                <ActionButton
                  label="Editar registro"
                  variant="secondary"
                  icon={<Pencil color={colors.text} size={14} />}
                  onPress={onEdit}
                />
                <ActionButton
                  label="Excluir"
                  variant="danger"
                  icon={<Trash2 color={colors.danger} size={14} />}
                  onPress={onDelete}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </ModalPanel>
    </AnimatedModal>
  );
}
