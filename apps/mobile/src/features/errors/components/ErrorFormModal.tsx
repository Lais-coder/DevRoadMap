import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { isValidStudyLink } from '../../tasks/studyLink';
import { TrackSelect } from '../../tracks/components/TrackChips';
import {
  hasAnyTrack,
  STUDY_TRACK_MAP,
  type StudyTrack,
} from '../../tracks/trackTypes';
import {
  ERROR_KINDS,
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

/**
 * Etapa 1: registro rápido. O foco vem da página em que a pessoa está, e o
 * motivo do erro e o conteúdo são perguntados na correção.
 */
export function ErrorFormModal({
  errorItem,
  initialTrack,
  onClose,
  onSave,
}: ErrorFormModalProps) {
  const { colors } = useTheme();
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
  const [studyLink, setStudyLink] = useState(errorItem?.studyLink ?? '');
  const [showDetails, setShowDetails] = useState(
    Boolean(errorItem?.source || errorItem?.studyLink),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Só as disciplinas do foco. Se nenhuma foi ligada a ele, mostra todas.
  const trackSubjects = subjects.filter(
    (subject) => track && subject.tracks.includes(track),
  );
  const availableSubjects =
    trackSubjects.length > 0
      ? subjects.filter(
          (subject) =>
            trackSubjects.includes(subject) || subject.id === subjectId,
        )
      : subjects;
  const availableTopics = topics.filter(
    (topic) => topic.subjectId === subjectId,
  );
  // Depois de corrigida, a questão precisa manter o conteúdo.
  const isCorrected = Boolean(errorItem?.correctedAt);
  // Uma questão antiga pode seguir os focos da disciplina; as novas, não.
  const isTrackRequired =
    !errorItem || !hasAnyTrack({ subjectId }, subjects);
  // Só pergunta o foco se não houver de onde tirar.
  const showTrackSelect =
    isTrackRequired && !(errorItem ? errorItem.track : initialTrack);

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
      setShowDetails(true);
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
        category: errorItem?.category,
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
      <SafeAreaView className="w-full max-w-[560px]">
        <ModalPanel className="overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
          <ModalHeader
            title={
              errorItem
                ? `Editar questão nº ${errorItem.number}`
                : 'Registrar questão'
            }
            subtitle={
              track ? `Caderno de ${STUDY_TRACK_MAP[track].label}` : 'Caderno de erros'
            }
            onClose={onClose}
          />
          <ScrollView
            className="px-5 py-4"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-5 pb-6">
              <FormError message={formError} />
              <TextField
                label="Qual foi a questão? *"
                value={title}
                onChangeText={setTitle}
                placeholder="Ex.: Vértice da parábola"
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
              </View>

              {showTrackSelect ? (
                <TrackSelect
                  value={track}
                  onChange={setTrack}
                  required
                  hint="A questão aparece só no caderno deste foco."
                />
              ) : null}

              {availableSubjects.length > 0 ? (
                <View className="gap-2">
                  <FieldLabel>Disciplina (opcional)</FieldLabel>
                  <View className="flex-row flex-wrap gap-2">
                    {availableSubjects.map((subject) => (
                      <Chip
                        key={subject.id}
                        label={subject.name}
                        color={subject.color}
                        active={subjectId === subject.id}
                        onPress={() =>
                          selectSubject(
                            subjectId === subject.id ? undefined : subject.id,
                          )
                        }
                      />
                    ))}
                  </View>
                </View>
              ) : null}

              {availableTopics.length > 0 ? (
                <View className="gap-2">
                  <FieldLabel>Conteúdo (opcional)</FieldLabel>
                  <View className="flex-row flex-wrap gap-2">
                    {availableTopics.map((topic) => (
                      <Chip
                        key={topic.id}
                        label={topic.title}
                        active={topicId === topic.id}
                        onPress={() =>
                          setTopicId(
                            topicId === topic.id ? undefined : topic.id,
                          )
                        }
                      />
                    ))}
                  </View>
                </View>
              ) : null}

              {isCorrected && !topicId ? (
                <TextField
                  label="Conteúdo cobrado *"
                  value={contentLabel}
                  onChangeText={setContentLabel}
                  placeholder="Ex.: Função quadrática"
                  maxLength={100}
                />
              ) : null}

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: showDetails }}
                onPress={() => setShowDetails((value) => !value)}
                className="min-h-10 flex-row items-center gap-2 self-start active:opacity-80"
              >
                {showDetails ? (
                  <ChevronUp color={colors.primaryLight} size={16} />
                ) : (
                  <ChevronDown color={colors.primaryLight} size={16} />
                )}
                <Text className="text-sm text-dev-primaryLight">
                  {showDetails ? 'Menos detalhes' : 'Mais detalhes'}
                </Text>
              </Pressable>

              {showDetails ? (
                <>
                  <TextField
                    label="Prova ou lista"
                    value={source}
                    onChangeText={setSource}
                    placeholder="Ex.: ENEM 2024 · Q. 142"
                    maxLength={100}
                  />
                  <TextField
                    label="Link da questão"
                    value={studyLink}
                    onChangeText={setStudyLink}
                    placeholder="https://..."
                    autoCapitalize="none"
                    keyboardType="url"
                    maxLength={400}
                  />
                </>
              ) : null}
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
