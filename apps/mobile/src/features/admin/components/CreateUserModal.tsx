import { X } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text, TextInput } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { useTheme } from '../../../theme/ThemeProvider';
import { ModalPanel } from '../../errors/components/ErrorUi';
import {
  USER_EMAIL_MAX,
  USER_NAME_MAX,
  type NewUserInput,
} from '../adminTypes';
import {
  normalizeProfile,
  validatePassword,
  validateProfile,
} from '../userValidation';
import { PasswordField } from './PasswordField';

interface CreateUserModalProps {
  visible: boolean;
  onClose: () => void;
  /** Deve lançar um Error com a mensagem a exibir se a API recusar. */
  onSubmit: (input: NewUserInput) => Promise<void>;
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
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  /** Fecha e limpa o formulário, para a próxima abertura começar vazia. */
  function close() {
    setName('');
    setEmail('');
    setPassword('');
    setError(null);
    setIsSaving(false);
    onClose();
  }

  async function handleSave() {
    if (isSaving) return;
    const input: NewUserInput = {
      ...normalizeProfile({ name, email }),
      password,
    };
    const validationError = validateProfile(input) ?? validatePassword(password);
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
        className="w-full max-w-[500px]"
      >
        <ModalPanel className="overflow-hidden rounded-[28px] border border-dev-border bg-dev-surface">
        <ScrollView
          className="shrink"
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-5 px-5 pb-5 pt-6"
        >
          <View className="flex-row items-start justify-between">
            <View className="flex-1 gap-1">
              <Text className="text-[22px] text-dev-text">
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
            <Text className="text-sm text-dev-text">Nome</Text>
            <TextInput
              accessibilityLabel="Nome do usuário"
              value={name}
              onChangeText={(value) => {
                setName(value);
                setError(null);
              }}
              placeholder="Ex.: Maria Souza"
              placeholderTextColor={colors.placeholder}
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
            <Text className="text-sm text-dev-text">E-mail</Text>
            <TextInput
              ref={emailRef}
              accessibilityLabel="E-mail do usuário"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setError(null);
              }}
              placeholder="maria@exemplo.com"
              placeholderTextColor={colors.placeholder}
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
            <PasswordField
              ref={passwordRef}
              label="Senha inicial"
              accessibilityLabel="Senha inicial do usuário"
              value={password}
              editable={!isSaving}
              onChange={(value) => {
                setPassword(value);
                setError(null);
              }}
              onSubmit={() => void handleSave()}
            />
            <Text className="text-xs text-dev-textSecondary">
              O usuário não troca a própria senha. Se esquecer, você pode
              redefini-la.
            </Text>
          </View>
        </ScrollView>
        <View className="gap-3 border-t border-dev-border px-5 py-4">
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
              <Text className="text-dev-text">Cancelar</Text>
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
              <Text className="text-dev-on-primary">
                {isSaving ? 'Cadastrando...' : 'Cadastrar'}
              </Text>
            </Pressable>
          </View>
        </View>
        </ModalPanel>
      </SafeAreaView>
    </AnimatedModal>
  );
}
