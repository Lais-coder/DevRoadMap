import { ExternalLink } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { useTheme } from '../../../theme/ThemeProvider';
import { CorrectionNotes } from '../../errors/components/CorrectionNotes';
import {
  ActionButton,
  CheckRow,
  FieldLabel,
  FormError,
  ModalHeader,
  ModalPanel,
} from '../../errors/components/ErrorUi';
import { useErrors } from '../../errors/ErrorsProvider';
import {
  REVIEW_STAGE_MAP,
  type ErrorQuestion,
  type ErrorReview,
  type ReviewResult,
} from '../../errors/errorTypes';
import { openSafeStudyLink } from '../../tasks/studyLink';

/** Etapa 4: uma revisão programada. As anotações começam escondidas. */
export function ReviewSessionModal({
  errorItem,
  review,
  onClose,
}: {
  errorItem: ErrorQuestion;
  review: ErrorReview;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const { recordReview } = useErrors();
  const [showNotes, setShowNotes] = useState(false);
  const [canExplain, setCanExplain] = useState(errorItem.canExplain);
  const [solvesSimilar, setSolvesSimilar] = useState(errorItem.solvesSimilar);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const stage = REVIEW_STAGE_MAP[review.stage];

  async function handleResult(result: ReviewResult) {
    setFormError(null);
    setIsSaving(true);
    try {
      await recordReview(errorItem.id, review.id, result, {
        canExplain,
        solvesSimilar: solvesSimilar || review.stage === 'day_15',
      });
      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Não foi possível registrar a revisão.',
      );
      setIsSaving(false);
    }
  }

  return (
    <AnimatedModal visible onRequestClose={onClose}>
      <ModalPanel className="w-full max-w-[640px] overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
        <ModalHeader
          title={stage.title}
          subtitle={`Questão nº ${errorItem.number} · revisão de ${stage.label}`}
          onClose={onClose}
        />
        <ScrollView
          contentContainerClassName="px-5 py-4"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-5">
            <View className="gap-1.5">
              <Text className="text-lg text-dev-text">
                {errorItem.title}
              </Text>
              {errorItem.source ? (
                <Text className="text-xs text-dev-textSecondary">
                  {errorItem.source}
                </Text>
              ) : null}
            </View>
            <Text className="text-sm leading-6 text-dev-text">
              {stage.instruction}
            </Text>
            {errorItem.studyLink ? (
              <ActionButton
                label="Abrir questão"
                variant="secondary"
                icon={<ExternalLink color={colors.text} size={15} />}
                onPress={() => {
                  openSafeStudyLink(errorItem.studyLink!).catch(() =>
                    setFormError('Não foi possível abrir o link.'),
                  );
                }}
              />
            ) : null}

            {showNotes ? (
              <View className="rounded-2xl border border-dev-border bg-dev-secondary/45 p-4">
                <CorrectionNotes errorItem={errorItem} />
              </View>
            ) : (
              <ActionButton
                label="Já tentei: conferir anotações"
                variant="secondary"
                onPress={() => setShowNotes(true)}
              />
            )}

            {review.stage === 'day_30' ? (
              <View className="gap-1.5">
                <FieldLabel>Critério de domínio, sem consulta</FieldLabel>
                <CheckRow
                  label="Consigo explicar o conceito com minhas palavras"
                  checked={canExplain}
                  onToggle={() => setCanExplain((value) => !value)}
                />
                <CheckRow
                  label="Resolvo questões semelhantes corretamente"
                  checked={solvesSimilar}
                  onToggle={() => setSolvesSimilar((value) => !value)}
                />
                <Text className="text-xs text-dev-textSecondary">
                  O conteúdo só conta como dominado com os dois itens marcados.
                </Text>
              </View>
            ) : null}
          </View>
        </ScrollView>
        <View className="gap-3 border-t border-dev-border px-5 py-3.5">
          <FormError message={formError} />
          <View className="flex-row flex-wrap justify-end gap-3">
            <ActionButton
              label={stage.failLabel}
              variant="danger"
              disabled={isSaving}
              onPress={() => void handleResult('fail')}
            />
            <ActionButton
              label={stage.successLabel}
              disabled={isSaving}
              onPress={() => void handleResult('success')}
            />
          </View>
          <Text className="text-right text-xs text-dev-textSecondary">
            {review.stage === 'day_1'
              ? 'Se ainda não recordou, esta revisão volta amanhã.'
              : 'Se errou, a questão volta para a correção.'}
          </Text>
        </View>
      </ModalPanel>
    </AnimatedModal>
  );
}
