import { Eye, EyeOff, Info, Lock, Mail, Route } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { FadeInView } from '../../components/FadeInView';
import { ApiError } from '../../services/api/apiClient';
import { useTheme } from '../../theme/ThemeProvider';
import { useAuth } from './AuthProvider';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen() {
  const { colors } = useTheme();
  const { status, notice, signIn, clearNotice } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  async function handleSubmit() {
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (!password) {
      setError('Informe sua senha.');
      return;
    }

    setError(null);
    clearNotice();
    setIsSubmitting(true);
    try {
      await signIn(trimmedEmail, password);
      // O Stack.Protected do layout raiz leva para a área certa.
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Não foi possível entrar. Tente novamente.',
      );
      setIsSubmitting(false);
    }
  }

  if (status === 'loading') {
    return (
      <View className="flex-1 items-center justify-center bg-dev-background">
        <AmbientBackdrop />
        <ActivityIndicator color={colors.primaryLight} size="large" />
        <Text className="mt-4 text-sm text-dev-textSecondary">
          Verificando sua sessão...
        </Text>
      </View>
    );
  }

  const message = error ?? notice;

  return (
    <View className="flex-1 bg-dev-background">
      <AmbientBackdrop />
      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1"
        >
          <ScrollView
            contentContainerClassName="flex-grow items-center justify-center px-5 py-10"
            keyboardShouldPersistTaps="handled"
          >
            <FadeInView offsetY={12} style={{ width: '100%', maxWidth: 400 }}>
              <View className="w-full gap-6 rounded-3xl border border-dev-border bg-dev-surface p-6">
                <View className="items-center gap-3">
                  <View className="h-14 w-14 items-center justify-center rounded-2xl bg-dev-secondary">
                    <Route color={colors.primaryLight} size={28} />
                  </View>
                  <View className="items-center">
                    <Text className="text-2xl font-extrabold text-dev-text">
                      Dev<Text className="text-dev-primaryLight">Roadmap</Text>
                    </Text>
                    <Text className="mt-1 text-[10px] font-semibold tracking-[1.4px] text-dev-textSecondary">
                      PLANEJE · ESTUDE · EVOLUA
                    </Text>
                  </View>
                  <Text className="text-center text-sm text-dev-textSecondary">
                    Entre com a conta criada pelo administrador.
                  </Text>
                </View>

                {message && (
                  <View
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                    className="rounded-2xl border border-dev-danger/40 bg-dev-background px-4 py-3"
                  >
                    <Text className="text-sm text-dev-danger">{message}</Text>
                  </View>
                )}

                <View className="gap-4">
                  <View className="gap-2">
                    <Text className="text-sm font-semibold text-dev-text">
                      E-mail
                    </Text>
                    <View className="min-h-12 flex-row items-center gap-3 rounded-2xl border border-dev-border bg-dev-background px-4">
                      <Mail color={colors.textSecondary} size={18} />
                      <TextInput
                        accessibilityLabel="E-mail"
                        value={email}
                        onChangeText={(value) => {
                          setEmail(value);
                          setError(null);
                        }}
                        placeholder="voce@exemplo.com"
                        placeholderTextColor={colors.textSecondary}
                        autoCapitalize="none"
                        autoComplete="email"
                        autoCorrect={false}
                        keyboardType="email-address"
                        textContentType="username"
                        returnKeyType="next"
                        onSubmitEditing={() => passwordRef.current?.focus()}
                        submitBehavior="submit"
                        maxLength={160}
                        editable={!isSubmitting}
                        className="min-h-12 flex-1 text-base text-dev-text"
                      />
                    </View>
                  </View>

                  <View className="gap-2">
                    <Text className="text-sm font-semibold text-dev-text">
                      Senha
                    </Text>
                    <View className="min-h-12 flex-row items-center gap-3 rounded-2xl border border-dev-border bg-dev-background pl-4 pr-1">
                      <Lock color={colors.textSecondary} size={18} />
                      <TextInput
                        ref={passwordRef}
                        accessibilityLabel="Senha"
                        value={password}
                        onChangeText={(value) => {
                          setPassword(value);
                          setError(null);
                        }}
                        placeholder="Sua senha"
                        placeholderTextColor={colors.textSecondary}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoComplete="current-password"
                        autoCorrect={false}
                        textContentType="password"
                        returnKeyType="go"
                        onSubmitEditing={() => void handleSubmit()}
                        maxLength={128}
                        editable={!isSubmitting}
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
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Entrar"
                  accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
                  disabled={isSubmitting}
                  onPress={() => void handleSubmit()}
                  className="min-h-12 flex-row items-center justify-center gap-2 rounded-2xl bg-dev-primary px-4 active:opacity-80 disabled:opacity-60"
                >
                  {isSubmitting && (
                    <ActivityIndicator color={colors.onPrimary} size="small" />
                  )}
                  <Text className="text-base font-bold text-dev-on-primary">
                    {isSubmitting ? 'Entrando...' : 'Entrar'}
                  </Text>
                </Pressable>

                <View className="flex-row items-start gap-2 rounded-2xl bg-dev-secondary/60 px-4 py-3">
                  <Info color={colors.textSecondary} size={16} />
                  <Text className="flex-1 text-xs text-dev-textSecondary">
                    Não tem uma conta? Solicite seu acesso ao administrador.
                  </Text>
                </View>
              </View>
            </FadeInView>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
