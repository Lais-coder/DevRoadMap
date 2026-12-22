import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { needsCorrection } from '../errorSchedule';
import { useErrors } from '../ErrorsProvider';
import {
  ERROR_CATEGORIES,
  ERROR_CATEGORY_MAP,
  type ErrorCategory,
  type ErrorQuestion,
} from '../errorTypes';
import {
  ActionButton,
  CheckRow,
  Chip,
  FieldLabel,
  FormError,
  ModalHeader,
  ModalPanel,
  TextField,
} from './ErrorUi';

const STEPS = ['Por que errei', 'Como resolve', 'O que aprendi'] as const;

/** Etapas 2 e 3 do caderno: diagnóstico e correção, em três passos curtos. */
export function ErrorCorrectionModal({
  errorItem,
  onClose,
}: {
  errorItem: ErrorQuestion;
  onClose: () => void;
}) {
  const { topics } = useSubjects();
  const { saveCorrection } = useErrors();
  const [category, setCategory] = useState<ErrorCategory | undefined>(
    errorItem.category,
  );
  const [contentLabel, setContentLabel] = useState(
    errorItem.contentLabel ?? '',
  );
  const [mistakeNotes, setMistakeNotes] = useState(
    errorItem.mistakeNotes ?? '',
  );
  const [correctionNotes, setCorrectionNotes] = useState(
    errorItem.correctionNotes ?? '',
  );
  const [theoryReviewed, setTheoryReviewed] = useState(
    errorItem.theoryReviewed,
  );
  const [learningNotes, setLearningNotes] = useState(
    errorItem.learningNotes ?? '',
  );
  const [preventionNotes, setPreventionNotes] = useState(
    errorItem.preventionNotes ?? '',
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const startsCycle = needsCorrection(errorItem);
  const topic = topics.find((item) => item.id === errorItem.topicId);

  /** O que falta preencher em um passo. */
  function getMissing(index: number) {
    const required: [string, string | undefined][][] = [
      [
        ['motivo do erro', category],
        ['conteúdo cobrado', topic ? topic.title : contentLabel],
        ['análise da resposta', mistakeNotes],
      ],
      [['resolução correta', correctionNotes]],
      [
        ['o que aprendeu', learningNotes],
        ['estratégia', preventionNotes],
      ],
    ];
    return required[index]
      .filter(([, value]) => !value?.trim())
      .map(([label]) => label);
  }

  // Uma correção pausada continua no primeiro passo incompleto.
  const [step, setStep] = useState(() => {
    if (errorItem.status !== 'pending') return 0;
    const firstIncomplete = STEPS.findIndex(
      (_, index) => getMissing(index).length > 0,
    );
    return firstIncomplete === -1 ? STEPS.length - 1 : firstIncomplete;
  });
  const isLast = step === STEPS.length - 1;

  function handleNext() {
    const missing = getMissing(step);
    if (missing.length > 0) {
      setFormError(`Para continuar, preencha: ${missing.join(', ')}.`);
      return;
    }
    setFormError(null);
    setStep(step + 1);
  }

  async function handleSave(complete: boolean) {
    setFormError(null);
    setIsSaving(true);
    try {
      await saveCorrection(
        errorItem.id,
        {
          category,
          contentLabel,
          mistakeNotes,
          correctionNotes,
          theoryReviewed,
          learningNotes,
          preventionNotes,
        },
        complete,
      );
      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar a correção.',
      );
      setIsSaving(false);
    }
  }

  return (
    <AnimatedModal visible onRequestClose={onClose} keyboardAvoiding>
      <SafeAreaView className="w-full max-w-[640px]">
        <ModalPanel className="overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
          <ModalHeader
            title={`Corrigir questão nº ${errorItem.number}`}
            subtitle={errorItem.title}
            onClose={onClose}
          />
          <View className="gap-2 px-5 pt-4">
            <View className="flex-row gap-1.5">
              {STEPS.map((label, index) => (
                <View
                  key={label}
                  className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-dev-primary' : 'bg-dev-secondary'}`}
                />
              ))}
            </View>
            <Text className="text-base text-dev-text">
              {STEPS[step]}
            </Text>
            <Text className="text-xs text-dev-textSecondary">
              Passo {step + 1} de {STEPS.length}
            </Text>
          </View>

          <ScrollView
            key={step}
            contentContainerClassName="gap-4 px-5 py-4"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {step === 0 ? (
              <>
                {errorItem.status === 'recurrent' ? (
                  <View className="rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5">
                    <Text className="text-sm text-dev-text">
                      O erro se repetiu. Reforce o conteúdo e atualize suas
                      anotações: ao concluir, as revisões recomeçam.
                    </Text>
                  </View>
                ) : null}
                <View className="gap-2">
                  <FieldLabel>Motivo do erro *</FieldLabel>
                  <View className="flex-row flex-wrap gap-2">
                    {ERROR_CATEGORIES.map((item) => (
                      <Chip
                        key={item.id}
                        label={item.label}
                        color={item.color}
                        active={category === item.id}
                        onPress={() => setCategory(item.id)}
                      />
                    ))}
                  </View>
                  {category ? (
                    <Text className="text-xs text-dev-textSecondary">
                      {ERROR_CATEGORY_MAP[category].description}
                    </Text>
                  ) : null}
                </View>
                {topic ? (
                  <View className="gap-1.5">
                    <FieldLabel>Conteúdo cobrado</FieldLabel>
                    <Text className="text-sm text-dev-text">{topic.title}</Text>
                  </View>
                ) : (
                  <TextField
                    label="Conteúdo cobrado *"
                    value={contentLabel}
                    onChangeText={setContentLabel}
                    placeholder="Ex.: Função quadrática"
                    maxLength={100}
                  />
                )}
                <TextField
                  label="Análise da resposta incorreta *"
                  value={mistakeNotes}
                  onChangeText={setMistakeNotes}
                  placeholder="Que raciocínio levou à resposta errada ou à dúvida?"
                  multiline
                  maxLength={2000}
                />
              </>
            ) : step === 1 ? (
              <>
                <TextField
                  label="Resolução correta *"
                  hint="Descreva o raciocínio, não só a alternativa certa."
                  value={correctionNotes}
                  onChangeText={setCorrectionNotes}
                  placeholder="Passo a passo até a resposta"
                  multiline
                  maxLength={2000}
                />
                <CheckRow
                  label="Revisei a teoria (marque se foi necessário)"
                  checked={theoryReviewed}
                  onToggle={() => setTheoryReviewed((value) => !value)}
                />
              </>
            ) : (
              <>
                <TextField
                  label="O que aprendi, com minhas palavras *"
                  value={learningNotes}
                  onChangeText={setLearningNotes}
                  placeholder="Explique como se estivesse ensinando alguém"
                  multiline
                  maxLength={2000}
                />
                <TextField
                  label="Estratégia para não repetir o erro *"
                  value={preventionNotes}
                  onChangeText={setPreventionNotes}
                  placeholder="Ex.: Grifar o que o enunciado pede antes de calcular"
                  multiline
                  maxLength={2000}
                />
              </>
            )}
          </ScrollView>

          <View className="gap-3 border-t border-dev-border px-5 py-3.5">
            <FormError message={formError} />
            <View className="flex-row flex-wrap justify-end gap-3">
              {startsCycle ? (
                <ActionButton
                  label="Continuar depois"
                  variant="secondary"
                  disabled={isSaving}
                  onPress={() => void handleSave(false)}
                />
              ) : null}
              {step > 0 ? (
                <ActionButton
                  label="Voltar"
                  variant="secondary"
                  disabled={isSaving}
                  onPress={() => {
                    setFormError(null);
                    setStep(step - 1);
                  }}
                />
              ) : null}
              <ActionButton
                label={
                  !isLast
                    ? 'Próximo'
                    : startsCycle
                      ? 'Concluir e agendar revisões'
                      : 'Salvar alterações'
                }
                disabled={isSaving}
                onPress={() => {
                  if (isLast) void handleSave(true);
                  else handleNext();
                }}
              />
            </View>
          </View>
        </ModalPanel>
      </SafeAreaView>
    </AnimatedModal>
  );
}
