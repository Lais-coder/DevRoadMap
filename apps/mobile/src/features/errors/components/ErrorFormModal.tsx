import { X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedModal } from '../../../components/AnimatedModal';
import { JiraSelectButton } from '../../../components/JiraSelectButton';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { isValidStudyLink } from '../../tasks/studyLink';
import {
  ERROR_CATEGORIES,
  ERROR_STATUSES,
  type ErrorCategory,
  type ErrorQuestion,
  type ErrorStatus,
  type NewErrorQuestion,
} from '../errorTypes';

interface ErrorFormModalProps {
  visible: boolean;
  errorItem?: ErrorQuestion;
  initialStatus?: ErrorStatus;
  onClose: () => void;
  onSave: (data: NewErrorQuestion) => Promise<void>;
}

export function ErrorFormModal({
  visible,
  errorItem,
  initialStatus,
  onClose,
  onSave,
}: ErrorFormModalProps) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();

  const [title, setTitle] = useState(errorItem?.title ?? '');
  const [source, setSource] = useState(errorItem?.source ?? '');
  const [subjectId, setSubjectId] = useState<string | undefined>(
    errorItem?.subjectId,
  );
  const [topicId, setTopicId] = useState<string | undefined>(errorItem?.topicId);
  const [category, setCategory] = useState<ErrorCategory>(
    errorItem?.category ?? 'content_gap',
  );
  const [status, setStatus] = useState<ErrorStatus>(
    errorItem?.status ?? initialStatus ?? 'review',
  );
  const [mistakeNotes, setMistakeNotes] = useState(
    errorItem?.mistakeNotes ?? '',
  );
  const [correctionNotes, setCorrectionNotes] = useState(
    errorItem?.correctionNotes ?? '',
  );
  const [studyLink, setStudyLink] = useState(errorItem?.studyLink ?? '');
  const [openDropdown, setOpenDropdown] = useState<'category' | 'status' | null>(
    null,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const categoryOptions = useMemo(
    () =>
      ERROR_CATEGORIES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  const statusOptions = useMemo(
    () =>
      ERROR_STATUSES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  const availableTopics = useMemo(
    () =>
      subjectId ? topics.filter((topic) => topic.subjectId === subjectId) : [],
    [subjectId, topics],
  );

  function handleSelectSubject(nextId: string | undefined) {
    setSubjectId(nextId);
    if (!nextId || topicId) {
      const stillValid = topics.some(
        (topic) => topic.id === topicId && topic.subjectId === nextId,
      );
      if (!stillValid) setTopicId(undefined);
    }
  }

  async function handleSave() {
    const trimmedTitle = title.trim();
    const trimmedLink = studyLink.trim();

    if (!trimmedTitle) {
      setFormError('Informe a questão ou o resumo do erro.');
      return;
    }

    if (trimmedTitle.length > 200) {
      setFormError('O título do erro deve ter no máximo 200 caracteres.');
      return;
    }

    if (trimmedLink && !isValidStudyLink(trimmedLink)) {
      setFormError('Informe um link válido começando com http:// ou https://.');
      return;
    }

    setFormError(null);
    setIsSaving(true);
    try {
      await onSave({
        title: trimmedTitle,
        source: source.trim() || undefined,
        subjectId,
        topicId,
        category,
        status,
        mistakeNotes: mistakeNotes.trim() || undefined,
        correctionNotes: correctionNotes.trim() || undefined,
        studyLink: trimmedLink || undefined,
      });
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o registro de erro.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AnimatedModal
      visible={visible}
      onRequestClose={onClose}
      variant="dialog"
      keyboardAvoiding
    >
      <SafeAreaView className="w-full max-w-[680px]">
        <View className="max-h-[90%] overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
          <View className="flex-row items-center justify-between border-b border-dev-border px-5 py-4">
            <View>
              <Text className="text-lg font-extrabold text-dev-text">
                {errorItem ? 'Editar erro registrado' : 'Registrar erro'}
              </Text>
              <Text className="text-xs text-dev-textSecondary">
                Documente a questão, o motivo e como evitar o erro na próxima vez.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar formulário"
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
            >
              <X color={colors.textSecondary} size={18} />
            </Pressable>
          </View>

          <ScrollView
            className="px-5 py-4"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-4 pb-2">
              {formError ? (
                <View className="rounded-xl border border-dev-danger/40 bg-dev-danger/10 px-3.5 py-2.5">
                  <Text className="text-xs font-medium text-dev-danger">
                    {formError}
                  </Text>
                </View>
              ) : null}

              <View className="gap-1.5">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  Questão ou resumo do erro *
                </Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Ex.: Errei o sinal ao isolar o vértice da parábola"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={200}
                  className="rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 text-sm font-medium text-dev-text"
                />
              </View>

              <View className="flex-row flex-wrap gap-3">
                <View className="min-w-[200px] flex-1 gap-1.5">
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Motivo do erro
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Selecionar motivo do erro"
                    options={categoryOptions}
                    value={category}
                    open={openDropdown === 'category'}
                    onToggle={() =>
                      setOpenDropdown((prev) =>
                        prev === 'category' ? null : 'category',
                      )
                    }
                    onSelect={(val) => {
                      setCategory(val);
                      setOpenDropdown(null);
                    }}
                    fullWidth
                  />
                </View>

                <View className="min-w-[180px] flex-1 gap-1.5">
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Etapa
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Selecionar etapa de revisão"
                    options={statusOptions}
                    value={status}
                    open={openDropdown === 'status'}
                    onToggle={() =>
                      setOpenDropdown((prev) =>
                        prev === 'status' ? null : 'status',
                      )
                    }
                    onSelect={(val) => {
                      setStatus(val);
                      setOpenDropdown(null);
                    }}
                    fullWidth
                  />
                </View>
              </View>

              <View className="gap-1.5">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  Origem / prova (opcional)
                </Text>
                <TextInput
                  value={source}
                  onChangeText={setSource}
                  placeholder="Ex.: ENEM 2024 · Caderno Azul · Q.142"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={100}
                  className="rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 text-sm text-dev-text"
                />
              </View>

              {subjects.length > 0 ? (
                <View className="gap-2">
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Disciplina vinculada
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleSelectSubject(undefined)}
                      className={[
                        'min-h-8 items-center justify-center rounded-full border px-3 py-1',
                        !subjectId
                          ? 'border-dev-primary bg-dev-primary/15'
                          : 'border-dev-border bg-dev-secondary/70',
                      ].join(' ')}
                    >
                      <Text
                        className={[
                          'text-xs font-semibold',
                          !subjectId
                            ? 'text-dev-primaryLight'
                            : 'text-dev-textSecondary',
                        ].join(' ')}
                      >
                        Geral
                      </Text>
                    </Pressable>
                    {subjects.map((subject) => {
                      const active = subjectId === subject.id;
                      return (
                        <Pressable
                          key={subject.id}
                          accessibilityRole="button"
                          onPress={() => handleSelectSubject(subject.id)}
                          className="min-h-8 flex-row items-center gap-1.5 rounded-full border px-3 py-1"
                          style={{
                            borderColor: active
                              ? subject.color
                              : colors.border,
                            backgroundColor: active
                              ? `${subject.color}22`
                              : colors.surfaceSecondary,
                          }}
                        >
                          <View
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: subject.color }}
                          />
                          <Text className="text-xs font-semibold text-dev-text">
                            {subject.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              {availableTopics.length > 0 ? (
                <View className="gap-2">
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Conteúdo da disciplina
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setTopicId(undefined)}
                      className={[
                        'min-h-8 items-center justify-center rounded-full border px-3 py-1',
                        !topicId
                          ? 'border-dev-primary bg-dev-primary/15'
                          : 'border-dev-border bg-dev-secondary/70',
                      ].join(' ')}
                    >
                      <Text
                        className={[
                          'text-xs font-semibold',
                          !topicId
                            ? 'text-dev-primaryLight'
                            : 'text-dev-textSecondary',
                        ].join(' ')}
                      >
                        Sem conteúdo específico
                      </Text>
                    </Pressable>
                    {availableTopics.map((topic) => {
                      const active = topicId === topic.id;
                      return (
                        <Pressable
                          key={topic.id}
                          accessibilityRole="button"
                          onPress={() => setTopicId(topic.id)}
                          className={[
                            'min-h-8 items-center justify-center rounded-full border px-3 py-1',
                            active
                              ? 'border-dev-primary bg-dev-primary/15'
                              : 'border-dev-border bg-dev-secondary/70',
                          ].join(' ')}
                        >
                          <Text
                            className={[
                              'text-xs font-semibold',
                              active
                                ? 'text-dev-primaryLight'
                                : 'text-dev-textSecondary',
                            ].join(' ')}
                          >
                            {topic.title}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              <View className="gap-1.5">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  O que causou o erro (armadilha)
                </Text>
                <TextInput
                  value={mistakeNotes}
                  onChangeText={setMistakeNotes}
                  placeholder="Descreva o raciocínio errado ou a distração que levou à alternativa incorreta..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  maxLength={800}
                  className="min-h-[82px] rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 text-sm text-dev-text"
                />
              </View>

              <View className="gap-1.5">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  Como resolver / conceito-chave
                </Text>
                <TextInput
                  value={correctionNotes}
                  onChangeText={setCorrectionNotes}
                  placeholder="Anote a regra, passo a passo ou estratégia para acertar da próxima vez..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  maxLength={800}
                  className="min-h-[82px] rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 text-sm text-dev-text"
                />
              </View>

              <View className="gap-1.5">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  Link da questão ou resolução (opcional)
                </Text>
                <TextInput
                  value={studyLink}
                  onChangeText={setStudyLink}
                  placeholder="https://..."
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  keyboardType="url"
                  maxLength={400}
                  className="rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 text-sm text-dev-text"
                />
              </View>
            </View>
          </ScrollView>

          <View className="flex-row items-center justify-end gap-3 border-t border-dev-border px-5 py-3.5">
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              disabled={isSaving}
              className="min-h-10 items-center justify-center rounded-xl border border-dev-border bg-dev-secondary px-4 py-2 active:opacity-80"
            >
              <Text className="text-sm font-semibold text-dev-textSecondary">
                Cancelar
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleSave()}
              disabled={isSaving}
              className="min-h-10 items-center justify-center rounded-xl bg-dev-primary px-5 py-2 active:opacity-90"
            >
              <Text className="text-sm font-bold text-white">
                {isSaving
                  ? 'Salvando...'
                  : errorItem
                    ? 'Salvar alterações'
                    : 'Registrar erro'}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </AnimatedModal>
  );
}
