import { X } from 'lucide-react-native';
import { Modal, Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import type { StudyTask } from '../taskTypes';

interface DeleteTaskModalProps {
  task: StudyTask | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteTaskModal({
  task,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteTaskModalProps) {
  const { colors } = useTheme();
  return (
    <Modal
      visible={task !== null}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <View className="flex-1 items-center justify-center bg-black/70 px-6">
        <Pressable
          accessible={false}
          disabled={isDeleting}
          onPress={onCancel}
          className="absolute inset-0"
        />
        <View className="w-full max-w-[420px] gap-4 rounded-[24px] border border-dev-border bg-dev-surface p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-dev-text">
              Excluir atividade?
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar confirmação"
              disabled={isDeleting}
              onPress={onCancel}
              className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
            >
              <X color={colors.textSecondary} size={18} />
            </Pressable>
          </View>
          <Text className="text-sm leading-5 text-dev-textSecondary">
            {`“${task?.title ?? ''}” será removida permanentemente.`}
          </Text>
          <View className="flex-row gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              disabled={isDeleting}
              className="min-h-11 flex-1 items-center justify-center rounded-xl bg-dev-secondary active:opacity-80"
            >
              <Text className="font-semibold text-dev-text">Cancelar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              disabled={isDeleting}
              className="min-h-11 flex-1 items-center justify-center rounded-xl bg-dev-danger active:opacity-80"
            >
              <Text className="font-bold text-dev-on-danger">
                {isDeleting ? 'Excluindo...' : 'Excluir'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
