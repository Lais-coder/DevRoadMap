import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { isValidStudyLink } from '../../tasks/studyLink';
import { TrackSelect } from '../../tracks/components/TrackChips';
import { hasAnyTrack, type StudyTrack } from '../../tracks/trackTypes';
import {
  ERROR_CATEGORIES,
  ERROR_KINDS,
  ERROR_KIND_MAP,
  type ErrorCategory,
  type ErrorKind,
  type ErrorQuestion,
  type NewErrorQuestion,
} from '../errorTypes';
import {
  ActionButton,
  Chip,
  FieldLabel,
  FormError,
  ModalHeader,
  ModalPanel,
  TextField,
} from './ErrorUi';

interface ErrorFormModalProps {
  errorItem?: ErrorQuestion;
  initialTrack?: StudyTrack;
  onClose: () => void;
  onSave: (data: NewErrorQuestion) => Promise<void>;
}

/** Etapa 1: registro da questão. O diagnóstico pode ficar para a correção. */
export function ErrorFormModal({
  errorItem,
  initialTrack,
  onClose,
  onSave,
}: ErrorFormModalProps) {
  const { subjects, topics } = useSubjects();
  const [title, setTitle] = useState(errorItem?.title ?? '');
  const [kind, setKind] = useState<ErrorKind>(errorItem?.kind ?? 'wrong');
  const [source, setSource] = useState(errorItem?.source ?? '');
  const [track, setTrack] = useState(
    errorItem ? errorItem.track : initialTrack,
  );
  const [subjectId, setSubjectId] = useState(errorItem?.subjectId);
  const [topicId, setTopicId] = useState(errorItem?.topicId);
  const [contentLabel, setContentLabel] = useState(
    errorItem?.contentLabel ?? '',
  );
  const [category, setCategory] = useState<ErrorCategory | undefined>(
    errorItem?.category,
  );
  const [studyLink, setStudyLink] = useState(errorItem?.studyLink ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const availableTopics = topics.filter(
    (topic) => topic.subjectId === subjectId,
  );
  // Depois de corrigida, a questão precisa manter diagnóstico e conteúdo.
  const isCorrected = Boolean(errorItem?.correctedAt);
  // Uma questão antiga pode seguir os focos da disciplina; as novas, não.
  const isTrackRequired =
    !errorItem || !hasAnyTrack({ subjectId }, subjects);

  function selectSubject(nextId: string | undefined) {
    setSubjectId(nextId);
    if (nextId !== subjectId) setTopicId(undefined);
  }

  async function handleSave() {
    const link = studyLink.trim();
    if (!title.trim()) {
      setFormError('Informe a questão ou o resumo do erro.');
      return;
    }
    if (isTrackRequired && !track) {
      setFormError('Escolha o foco de estudo da questão.');
      return;
    }
    if (link && !isValidStudyLink(link)) {
      setFormError('Informe um link válido começando com http:// ou https://.');
      return;
    }
    if (isCorrected && !topicId && !contentLabel.trim()) {
      setFormError('Informe o conteúdo cobrado na questão.');
      return;
    }

    setFormError(null);
    setIsSaving(true);
    try {
      await onSave({
        title,
        kind,
        source,
        track,
        subjectId,
        topicId,
        contentLabel,
        category,
        studyLink: link,
      });
      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar a questão.',
      );
      setIsSaving(false);
    }
  }

  return (
    <AnimatedModal visible onRequestClose={onClose} keyboardAvoiding>
      <SafeAreaView className="w-full max-w-[680px]">
        <ModalPanel className="overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
          <ModalHeader
            title={
              errorItem
                ? `Editar questão nº ${errorItem.number}`
                : 'Registrar questão'
            }
            subtitle="Inclua também acertos no chute e questões que geraram insegurança."
            onClose={onClose}
          />
          <ScrollView
            className="px-5 py-4"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-4 pb-6">
              <FormError message={formError} />
              <TextField
                label="Questão ou resumo *"
                value={title}
                onChangeText={setTitle}
                placeholder="Ex.: Vértice da parábola em problema de lucro máximo"
                maxLength={200}
              />

              <View className="gap-2">
                <FieldLabel>O que aconteceu? *</FieldLabel>
                <View className="flex-row flex-wrap gap-2">
                  {ERROR_KINDS.map((item) => (
                    <Chip
                      key={item.id}
                      label={item.label}
                      color={item.color}
                      active={kind === item.id}
                      onPress={() => setKind(item.id)}
                    />
                  ))}
                </View>
                <Text className="text-xs text-dev-textSecondary">
                  {ERROR_KIND_MAP[kind].description}
                </Text>
              </View>

              <TextField
                label="Prova ou lista (opcional)"
                value={source}
                onChangeText={setSource}
                placeholder="Ex.: ENEM 2024 · Caderno Azul · Q. 142 ou UECE 2025.1"
                maxLength={100}
              />

              <TrackSelect
                value={track}
                onChange={setTrack}
                required={isTrackRequired}
                hint={
                  track || isTrackRequired
                    ? 'A questão aparece só no caderno deste foco.'
                    : 'Sem escolha, aparece em todos os focos da disciplina.'
                }
              />

              {subjects.length > 0 ? (
                <View className="gap-2">
                  <FieldLabel>Disciplina</FieldLabel>
                  <View className="flex-row flex-wrap gap-2">
                    <Chip
                      label="Geral"
                      active={!subjectId}
                      onPress={() => selectSubject(undefined)}
                    />
                    {subjects.map((subject) => (
                      <Chip
                        key={subject.id}
                        label={subject.name}
                        color={subject.color}
                        active={subjectId === subject.id}
                        onPress={() => selectSubject(subject.id)}
                      />
                    ))}
                  </View>
                </View>
              ) : null}

              {availableTopics.length > 0 ? (
                <View className="gap-2">
                  <FieldLabel>Conteúdo da disciplina</FieldLabel>
                  <View className="flex-row flex-wrap gap-2">
                    <Chip
                      label="Outro"
                      active={!topicId}
                      onPress={() => setTopicId(undefined)}
                    />
                    {availableTopics.map((topic) => (
                      <Chip
                        key={topic.id}
                        label={topic.title}
                        active={topicId === topic.id}
                        onPress={() => setTopicId(topic.id)}
                      />
                    ))}
                  </View>
                </View>
              ) : null}

              {!topicId ? (
                <TextField
                  label={
                    isCorrected
                      ? 'Conteúdo cobrado *'
                      : 'Conteúdo cobrado (se já souber)'
                  }
                  value={contentLabel}
                  onChangeText={setContentLabel}
                  placeholder="Ex.: Função quadrática"
                  maxLength={100}
                />
              ) : null}

              <View className="gap-2">
                <FieldLabel>Motivo do erro</FieldLabel>
                <View className="flex-row flex-wrap gap-2">
                  {!isCorrected ? (
                    <Chip
                      label="Diagnosticar depois"
                      active={!category}
                      onPress={() => setCategory(undefined)}
                    />
                  ) : null}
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
              </View>

              <TextField
                label="Link da questão (opcional)"
                value={studyLink}
                onChangeText={setStudyLink}
                placeholder="https://..."
                autoCapitalize="none"
                keyboardType="url"
                maxLength={400}
              />
            </View>
          </ScrollView>
          <View className="flex-row justify-end gap-3 border-t border-dev-border px-5 py-3.5">
            <ActionButton
              label="Cancelar"
              variant="secondary"
              disabled={isSaving}
              onPress={onClose}
            />
            <ActionButton
              label={
                isSaving
                  ? 'Salvando...'
                  : errorItem
                    ? 'Salvar alterações'
                    : 'Registrar'
              }
              disabled={isSaving}
              onPress={() => void handleSave()}
            />
          </View>
        </ModalPanel>
      </SafeAreaView>
    </AnimatedModal>
  );
}
