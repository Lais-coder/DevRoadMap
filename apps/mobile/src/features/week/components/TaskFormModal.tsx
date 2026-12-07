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
import { X } from 'lucide-react-native';

import { colors } from '../../../theme/colors';
import type { StudyTask } from '../../tasks/taskTypes';
import { getDateKey } from '../../tasks/taskTypes';

interface TaskFormModalProps {
  visible: boolean;
  selectedDate: Date;
  task?: StudyTask;
  onClose: () => void;
  onSave: (task: Omit<StudyTask, 'id' | 'completed'>) => Promise<void>;
}

function formatSelectedDate(date: Date) {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function TaskFormModal({
  visible,
  selectedDate,
  task,
  onClose,
  onSave,
}: TaskFormModalProps) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [startTime, setStartTime] = useState(task?.startTime ?? '09:00');
  const [duration, setDuration] = useState(
    task ? String(task.durationMinutes) : '30',
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    const normalizedTitle = title.trim();
    const normalizedTime = startTime.trim();
    const durationMinutes = Number(duration);

    if (!normalizedTitle) {
      setError('Informe o nome da atividade.');
      return;
    }

    if (normalizedTitle.length > 80) {
      setError('O nome deve ter no máximo 80 caracteres.');
      return;
    }

    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(normalizedTime)) {
      setError('Informe um horário válido no formato HH:MM.');
      return;
    }

    if (
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1 ||
      durationMinutes > 1440
    ) {
      setError('A duração deve ser de 1 a 1440 minutos.');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSave({
        title: normalizedTitle,
        date: getDateKey(selectedDate),
        startTime: normalizedTime,
        durationMinutes,
      });
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar a atividade.',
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
      <View className="flex-1 justify-end bg-black/70">
        <Pressable
          accessible={false}
          onPress={onClose}
          className="absolute inset-0"
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'flex-end' }}
        >
          <SafeAreaView
            edges={['bottom']}
            className="max-h-[88%] w-full rounded-t-[28px] border border-dev-border bg-dev-surface"
          >
            <ScrollView
              className="shrink"
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-5 px-5 pb-5 pt-6"
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1 gap-1">
                  <Text className="text-[22px] font-bold text-dev-text">
                    {task ? 'Editar atividade' : 'Nova atividade'}
                  </Text>
                  <Text className="text-sm text-dev-textSecondary">
                    {formatSelectedDate(selectedDate)}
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
                  O que você vai estudar?
                </Text>
                <TextInput
                  accessibilityLabel="Nome da atividade"
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Ex.: Fundamentos de TypeScript"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={80}
                  returnKeyType="next"
                  className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                />
              </View>

              <View className="flex-row gap-3">
                <View className="flex-1 gap-2">
                  <Text className="text-sm font-semibold text-dev-text">
                    Horário
                  </Text>
                  <TextInput
                    accessibilityLabel="Horário de início"
                    value={startTime}
                    onChangeText={setStartTime}
                    placeholder="09:00"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                  />
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-sm font-semibold text-dev-text">
                    Duração (min)
                  </Text>
                  <TextInput
                    accessibilityLabel="Duração em minutos"
                    value={duration}
                    onChangeText={setDuration}
                    placeholder="30"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="number-pad"
                    maxLength={4}
                    className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                  />
                </View>
              </View>

              {error && (
                <Text accessibilityRole="alert" className="text-sm text-red-400">
                  {error}
                </Text>
              )}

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
                  accessibilityState={{ disabled: isSaving }}
                  onPress={() => void handleSave()}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl bg-dev-primary active:opacity-80"
                >
                  <Text className="font-bold text-dev-text">
                    {isSaving ? 'Salvando...' : task ? 'Salvar' : 'Adicionar'}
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
