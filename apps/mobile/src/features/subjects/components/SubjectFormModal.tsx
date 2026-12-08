import { Check, X } from 'lucide-react-native';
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
import {
  SUBJECT_COLORS,
  type NewSubject,
  type Subject,
} from '../subjectTypes';

interface SubjectFormModalProps {
  visible: boolean;
  subject?: Subject;
  onClose: () => void;
  onSave: (data: NewSubject) => Promise<void>;
}

export function SubjectFormModal({
  visible,
  subject,
  onClose,
  onSave,
}: SubjectFormModalProps) {
  const { colors } = useTheme();
  const [name, setName] = useState(subject?.name ?? '');
  const [description, setDescription] = useState(subject?.description ?? '');
  const [color, setColor] = useState(subject?.color ?? SUBJECT_COLORS[0]);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    const normalizedName = name.trim();
    const normalizedDescription = description.trim();

    if (!normalizedName) {
      setError('Informe o nome da disciplina.');
      return;
    }

    if (normalizedName.length > 60) {
      setError('O nome deve ter no máximo 60 caracteres.');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSave({
        name: normalizedName,
        description: normalizedDescription || undefined,
        color,
      });
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar a disciplina.',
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
            className="max-h-[88%] w-full max-w-[500px] rounded-[28px] border border-dev-border bg-dev-surface"
          >
            <ScrollView
              className="shrink"
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-5 px-5 pb-5 pt-6"
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1 gap-1">
                  <Text className="text-[22px] font-bold text-dev-text">
                    {subject ? 'Editar disciplina' : 'Nova disciplina'}
                  </Text>
                  <Text className="text-sm text-dev-textSecondary">
                    Organize seus conteúdos e acompanhe o andamento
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
                  Nome da disciplina
                </Text>
                <TextInput
                  accessibilityLabel="Nome da disciplina"
                  value={name}
                  onChangeText={setName}
                  placeholder="Ex.: Matemática, TypeScript, Redação"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={60}
                  className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Descrição (opcional)
                </Text>
                <TextInput
                  accessibilityLabel="Descrição da disciplina"
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Ex.: Edital ENEM, trilha backend, foco principal..."
                  placeholderTextColor={colors.textSecondary}
                  maxLength={240}
                  multiline
                  textAlignVertical="top"
                  className="min-h-20 rounded-2xl border border-dev-border bg-dev-background px-4 py-3 text-base text-dev-text"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Cor de identificação
                </Text>
                <View className="flex-row flex-wrap gap-3">
                  {SUBJECT_COLORS.map((swatch) => {
                    const isSelected = color === swatch;
                    return (
                      <Pressable
                        key={swatch}
                        accessibilityRole="button"
                        accessibilityLabel={`Cor ${swatch}`}
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => setColor(swatch)}
                        className="h-10 w-10 items-center justify-center rounded-full border-2"
                        style={{
                          backgroundColor: swatch,
                          borderColor: isSelected
                            ? colors.text
                            : 'transparent',
                        }}
                      >
                        {isSelected ? (
                          <Check color={colors.onPrimary} size={18} />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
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
                    {isSaving ? 'Salvando...' : subject ? 'Salvar' : 'Criar'}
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
