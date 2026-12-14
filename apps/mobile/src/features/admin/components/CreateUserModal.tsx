import { Eye, EyeOff, X } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedModal } from '../../../components/AnimatedModal';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  USER_EMAIL_MAX,
  USER_NAME_MAX,
  USER_NAME_MIN,
  USER_PASSWORD_MAX,
  USER_PASSWORD_MIN,
  type NewUserInput,
} from '../adminTypes';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface CreateUserModalProps {
  visible: boolean;
  onClose: () => void;
  /** Deve lançar um Error com a mensagem a exibir se a API recusar. */
  onSubmit: (input: NewUserInput) => Promise<void>;
}

function validate(input: NewUserInput): string | null {
  const name = input.name.trim();
  if (name.length < USER_NAME_MIN) {
    return `Informe o nome com pelo menos ${USER_NAME_MIN} caracteres.`;
  }
  if (name.length > USER_NAME_MAX) {
    return `O nome deve ter no máximo ${USER_NAME_MAX} caracteres.`;
  }
  if (!EMAIL_PATTERN.test(input.email.trim())) {
    return 'Informe um e-mail válido.';
  }
  if (input.password.length < USER_PASSWORD_MIN) {
    return `A senha deve ter pelo menos ${USER_PASSWORD_MIN} caracteres.`;
  }
  if (input.password.length > USER_PASSWORD_MAX) {
    return `A senha deve ter no máximo ${USER_PASSWORD_MAX} caracteres.`;
  }
  return null;
}

export function CreateUserModal({
  visible,
  onClose,
  onSubmit,
}: CreateUserModalProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  /** Fecha e limpa o formulário, para a próxima abertura começar vazia. */
  function close() {
    setName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setError(null);
    setIsSaving(false);
    onClose();
  }

  async function handleSave() {
    if (isSaving) return;
    const input: NewUserInput = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    };
    const validationError = validate(input);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSubmit(input);
      close();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível cadastrar o usuário.',
      );
      setIsSaving(false);
    }
  }

  const inputClass =
    'min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text';

  return (
    <AnimatedModal
      visible={visible}
      onRequestClose={close}
      backdropDisabled={isSaving}
      variant="dialog"
      keyboardAvoiding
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
                Novo usuário
              </Text>
              <Text className="text-sm text-dev-textSecondary">
                Crie o acesso e envie o e-mail e a senha para a pessoa.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar formulário"
              onPress={close}
              disabled={isSaving}
              className="h-10 w-10 items-center justify-center rounded-full bg-dev-secondary"
            >
              <X color={colors.textSecondary} size={19} />
            </Pressable>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-semibold text-dev-text">Nome</Text>
            <TextInput
              accessibilityLabel="Nome do usuário"
              value={name}
              onChangeText={(value) => {
                setName(value);
                setError(null);
              }}
              placeholder="Ex.: Maria Souza"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="words"
              autoComplete="off"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
              submitBehavior="submit"
              maxLength={USER_NAME_MAX}
              editable={!isSaving}
              className={inputClass}
            />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-semibold text-dev-text">E-mail</Text>
            <TextInput
              ref={emailRef}
              accessibilityLabel="E-mail do usuário"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setError(null);
              }}
              placeholder="maria@exemplo.com"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect={false}
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              submitBehavior="submit"
              maxLength={USER_EMAIL_MAX}
              editable={!isSaving}
              className={inputClass}
            />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-semibold text-dev-text">
              Senha inicial
            </Text>
            <View className="min-h-12 flex-row items-center rounded-2xl border border-dev-border bg-dev-background pl-4 pr-1">
              <TextInput
                ref={passwordRef}
                accessibilityLabel="Senha inicial do usuário"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError(null);
                }}
                placeholder={`Mínimo de ${USER_PASSWORD_MIN} caracteres`}
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={() => void handleSave()}
                maxLength={USER_PASSWORD_MAX}
                editable={!isSaving}
                className="min-h-12 flex-1 text-base text-dev-text"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Ocultar senha' : 'Mostrar senha'
                }
                onPress={() => setShowPassword((value) => !value)}
                className="h-10 w-10 items-center justify-center rounded-xl active:bg-dev-secondary"
              >
                {showPassword ? (
                  <EyeOff color={colors.textSecondary} size={18} />
                ) : (
                  <Eye color={colors.textSecondary} size={18} />
                )}
              </Pressable>
            </View>
            <Text className="text-xs text-dev-textSecondary">
              O usuário não troca a própria senha. Se esquecer, você pode
              redefini-la.
            </Text>
          </View>

          {error ? (
            <Text accessibilityRole="alert" className="text-sm text-dev-danger">
              {error}
            </Text>
          ) : null}

          <View className="flex-row gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={close}
              disabled={isSaving}
              className="min-h-12 flex-1 items-center justify-center rounded-2xl border border-dev-border bg-dev-secondary active:opacity-80"
            >
              <Text className="font-semibold text-dev-text">Cancelar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isSaving, busy: isSaving }}
              onPress={() => void handleSave()}
              disabled={isSaving}
              className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-dev-primary active:opacity-80 disabled:opacity-60"
            >
              {isSaving && (
                <ActivityIndicator color={colors.onPrimary} size="small" />
              )}
              <Text className="font-bold text-dev-on-primary">
                {isSaving ? 'Cadastrando...' : 'Cadastrar'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </AnimatedModal>
  );
}
