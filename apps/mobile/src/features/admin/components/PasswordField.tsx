import { Eye, EyeOff } from 'lucide-react-native';
import { useState, type Ref } from 'react';
import { Pressable, View } from 'react-native';

import { Text, TextInput } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { USER_PASSWORD_MAX, USER_PASSWORD_MIN } from '../adminTypes';

interface PasswordFieldProps {
  label: string;
  accessibilityLabel: string;
  value: string;
  editable: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  ref?: Ref<React.ComponentRef<typeof TextInput>>;
}

export function PasswordField({
  label,
  accessibilityLabel,
  value,
  editable,
  onChange,
  onSubmit,
  ref,
}: PasswordFieldProps) {
  const { colors } = useTheme();
  const [isShown, setIsShown] = useState(false);
  return (
    <View className="gap-2">
      <Text className="text-sm text-dev-text">{label}</Text>
      <View className="min-h-12 flex-row items-center rounded-2xl border border-dev-border bg-dev-background pl-4 pr-1">
        <TextInput
          ref={ref}
          accessibilityLabel={accessibilityLabel}
          value={value}
          onChangeText={onChange}
          placeholder={`Mínimo de ${USER_PASSWORD_MIN} caracteres`}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={!isShown}
          autoCapitalize="none"
          autoComplete="new-password"
          autoCorrect={false}
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          maxLength={USER_PASSWORD_MAX}
          editable={editable}
          className="min-h-12 min-w-0 flex-1 text-base text-dev-text"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isShown ? 'Ocultar senha' : 'Mostrar senha'}
          onPress={() => setIsShown((current) => !current)}
          className="h-10 w-10 items-center justify-center rounded-xl active:bg-dev-secondary"
        >
          {isShown ? (
            <EyeOff color={colors.textSecondary} size={18} />
          ) : (
            <Eye color={colors.textSecondary} size={18} />
          )}
        </Pressable>
      </View>
    </View>
  );
}
