import { X } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../../../theme/ThemeProvider';
import { isValidStudyLink } from '../../tasks/studyLink';
import {
  TOPIC_PRIORITY_META,
  TOPIC_STATUS_META,
  type NewTopic,
  type Topic,
  type TopicPriority,
  type TopicStatus,
} from '../subjectTypes';

const STATUS_OPTIONS: TopicStatus[] = [
  'not_started',
  'in_progress',
  'completed',
  'review',
];
const PRIORITY_OPTIONS: TopicPriority[] = ['high', 'medium', 'low'];

interface TopicFormModalProps {
  visible: boolean;
  subjectId: string;
  subjectName: string;
  parentTopic?: Topic;
  topic?: Topic;
  onClose: () => void;
  onSave: (data: NewTopic) => Promise<void>;
}

export function TopicFormModal({
  visible,
  subjectId,
  subjectName,
  parentTopic,
  topic,
  onClose,
  onSave,
}: TopicFormModalProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState(topic?.title ?? '');
  const [status, setStatus] = useState<TopicStatus>(
    topic?.status ?? 'not_started',
  );
  const [priority, setPriority] = useState<TopicPriority>(
    topic?.priority ?? 'medium',
  );
  const [notes, setNotes] = useState(topic?.notes ?? '');
  const [studyLink, setStudyLink] = useState(topic?.studyLink ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isSubtopic = Boolean(parentTopic || topic?.parentId);

  async function handleSave() {
    const normalizedTitle = title.trim();
    const normalizedNotes = notes.trim();
    const normalizedLink = studyLink.trim();

    if (!normalizedTitle) {
      setError('Informe o nome do conteúdo.');
      return;
    }

    if (normalizedTitle.length > 100) {
      setError('O título deve ter no máximo 100 caracteres.');
      return;
    }

    if (normalizedLink && !isValidStudyLink(normalizedLink)) {
      setError('Informe um link válido começando com http:// ou https://.');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSave({
        subjectId,
        parentId: topic?.parentId ?? parentTopic?.id,
        title: normalizedTitle,
        status,
        priority,
        notes: normalizedNotes || undefined,
        studyLink: normalizedLink || undefined,
      });
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar o conteúdo.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/50 px-4 py-6">
        <Pressable
          accessible={false}
          disabled={isSaving}
          onPress={onClose}
          className="absolute inset-0"
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{
            flex: 1,
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <SafeAreaView
            edges={['top', 'bottom']}
            className="max-h-[88%] w-full max-w-[540px] rounded-[28px] border border-dev-border bg-dev-surface"
          >
            <ScrollView
              className="shrink"
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-5 px-5 pb-5 pt-6"
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1 gap-1">
                  <Text className="text-[22px] font-bold text-dev-text">
                    {topic
                      ? isSubtopic
                        ? 'Editar subtópico'
                        : 'Editar conteúdo'
                      : isSubtopic
                        ? 'Novo subtópico'
                        : 'Novo conteúdo'}
                  </Text>
                  <Text className="text-sm text-dev-textSecondary">
                    {parentTopic
                      ? `${subjectName} · ${parentTopic.title}`
                      : subjectName}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Fechar formulário"
                  onPress={onClose}
                  disabled={isSaving}
                  className="h-10 w-10 items-center justify-center rounded-full bg-dev-secondary"
                >
                  <X color={colors.textSecondary} size={19} />
                </Pressable>
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Título
                </Text>
                <TextInput
                  accessibilityLabel="Título do conteúdo"
                  value={title}
                  onChangeText={setTitle}
                  placeholder={
                    isSubtopic
                      ? 'Ex.: Função quadrática, Hooks customizados'
                      : 'Ex.: Funções, Estruturas de Dados'
                  }
                  placeholderTextColor={colors.textSecondary}
                  maxLength={100}
                  className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Andamento
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {STATUS_OPTIONS.map((option) => {
                    const isSelected = status === option;
                    return (
                      <Pressable
                        key={option}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => setStatus(option)}
                        className={`min-h-10 items-center justify-center rounded-xl border px-3.5 ${
                          isSelected
                            ? 'border-dev-primary bg-dev-secondary'
                            : 'border-dev-border bg-dev-background'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            isSelected
                              ? 'text-dev-primaryLight'
                              : 'text-dev-textSecondary'
                          }`}
                        >
                          {TOPIC_STATUS_META[option].label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Prioridade
                </Text>
                <View className="flex-row gap-2">
                  {PRIORITY_OPTIONS.map((option) => {
                    const isSelected = priority === option;
                    return (
                      <Pressable
                        key={option}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => setPriority(option)}
                        className={`min-h-10 flex-1 items-center justify-center rounded-xl border ${
                          isSelected
                            ? 'border-dev-primary bg-dev-secondary'
                            : 'border-dev-border bg-dev-background'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            isSelected
                              ? 'text-dev-primaryLight'
                              : 'text-dev-textSecondary'
                          }`}
                        >
                          {TOPIC_PRIORITY_META[option].label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Anotações (opcional)
                </Text>
                <TextInput
                  accessibilityLabel="Anotações do conteúdo"
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Pontos-chave, dúvidas ou resumo rápido"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={500}
                  multiline
                  textAlignVertical="top"
                  className="min-h-20 rounded-2xl border border-dev-border bg-dev-background px-4 py-3 text-base text-dev-text"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Link de material (opcional)
                </Text>
                <TextInput
                  accessibilityLabel="Link de material"
                  value={studyLink}
                  onChangeText={setStudyLink}
                  placeholder="https://..."
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  maxLength={2048}
                  className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                />
              </View>

              {error ? (
                <Text accessibilityRole="alert" className="text-sm text-dev-danger">
                  {error}
                </Text>
              ) : null}

              <View className="flex-row gap-3">
                <Pressable
                  accessibilityRole="button"
                  onPress={onClose}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl border border-dev-border bg-dev-secondary active:opacity-80"
                >
                  <Text className="font-semibold text-dev-text">Cancelar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void handleSave()}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl bg-dev-primary active:opacity-80"
                >
                  <Text className="font-bold text-dev-on-primary">
                    {isSaving ? 'Salvando...' : topic ? 'Salvar' : 'Adicionar'}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
