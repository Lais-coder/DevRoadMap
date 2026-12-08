import { X } from 'lucide-react-native';
import { Modal, Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';

interface ConfirmActionModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  isLoading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmActionModal({
  visible,
  title,
  message,
  confirmLabel = 'Excluir',
  isLoading,
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  const { colors } = useTheme();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!isLoading) onCancel();
      }}
    >
      <View className="flex-1 items-center justify-center bg-black/70 px-6">
        <Pressable
          accessible={false}
          disabled={isLoading}
          onPress={onCancel}
          className="absolute inset-0"
        />
        <View className="w-full max-w-[420px] gap-4 rounded-[24px] border border-dev-border bg-dev-surface p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-dev-text">{title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar confirmação"
              disabled={isLoading}
              onPress={onCancel}
              className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
            >
              <X color={colors.textSecondary} size={18} />
            </Pressable>
          </View>
          <Text className="text-sm leading-5 text-dev-textSecondary">
            {message}
          </Text>
          <View className="flex-row gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              disabled={isLoading}
              className="min-h-11 flex-1 items-center justify-center rounded-xl bg-dev-secondary active:opacity-80"
            >
              <Text className="font-semibold text-dev-text">Cancelar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              disabled={isLoading}
              className="min-h-11 flex-1 items-center justify-center rounded-xl bg-dev-danger active:opacity-80"
            >
              <Text className="font-bold text-dev-on-danger">
                {isLoading ? 'Excluindo...' : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
