import {
  ChevronRight,
  KeyRound,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  ActionButton,
  FormError,
  ModalHeader,
  ModalPanel,
  TextField,
} from '../../errors/components/ErrorUi';
import {
  USER_EMAIL_MAX,
  USER_NAME_MAX,
  type ManagedUser,
  type UserProfileInput,
} from '../adminTypes';
import {
  normalizeProfile,
  validatePassword,
  validateProfile,
} from '../userValidation';
import { PasswordField } from './PasswordField';

type Step = 'menu' | 'edit' | 'password' | 'status' | 'delete';

interface ManageUserModalProps {
  user: ManagedUser;
  onClose: () => void;
  /**
   * Cada ação fecha a janela ao concluir e deve lançar um Error com a
   * mensagem a exibir se a API recusar.
   */
  onEdit: (input: UserProfileInput) => Promise<void>;
  onResetPassword: (password: string) => Promise<void>;
  onSetStatus: (isActive: boolean) => Promise<void>;
  onDelete: () => Promise<void>;
}

function MenuRow({
  icon: Icon,
  label,
  detail,
  isDanger = false,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  detail: string;
  isDanger?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl border border-dev-border bg-dev-background px-4 py-3 active:opacity-80"
    >
      <Icon color={isDanger ? colors.danger : colors.primaryLight} size={18} />
      <View className="min-w-0 flex-1">
        <Text
          className={`text-sm ${isDanger ? 'text-dev-danger' : 'text-dev-text'}`}
        >
          {label}
        </Text>
        <Text className="text-xs text-dev-textSecondary">{detail}</Text>
      </View>
      <ChevronRight color={colors.textSecondary} size={16} />
    </Pressable>
  );
}

/**
 * Uma janela só, com um passo por ação: empilhar modais falha no iOS.
 * Monte com `key={user.id}` para começar sempre do menu.
 */
export function ManageUserModal({
  user,
  onClose,
  onEdit,
  onResetPassword,
  onSetStatus,
  onDelete,
}: ManageUserModalProps) {
  const [step, setStep] = useState<Step>('menu');
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  function goTo(next: Step) {
    setName(user.name);
    setEmail(user.email);
    setPassword('');
    setError(null);
    setStep(next);
  }

  /** O aviso some assim que a pessoa começa a corrigir. */
  function edit(setValue: (value: string) => void) {
    return (value: string) => {
      setValue(value);
      setError(null);
    };
  }

  function close() {
    if (!isBusy) onClose();
  }

  async function run(action: () => Promise<void>) {
    if (isBusy) return;
    setError(null);
    setIsBusy(true);
    try {
      await action();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : 'Não foi possível concluir. Tente novamente.',
      );
      setIsBusy(false);
    }
  }

  function saveProfile() {
    const input = normalizeProfile({ name, email });
    const invalid = validateProfile(input);
    if (invalid) setError(invalid);
    else void run(() => onEdit(input));
  }

  function savePassword() {
    const invalid = validatePassword(password);
    if (invalid) setError(invalid);
    else void run(() => onResetPassword(password));
  }

  const steps: Record<
    Exclude<Step, 'menu'>,
    {
      title: string;
      confirmLabel: string;
      isDanger?: boolean;
      onConfirm: () => void;
      body: React.ReactNode;
    }
  > = {
    edit: {
      title: 'Editar dados',
      confirmLabel: 'Salvar',
      onConfirm: saveProfile,
      body: (
        <>
          <TextField
            label="Nome"
            value={name}
            onChangeText={edit(setName)}
            autoCapitalize="words"
            autoComplete="off"
            maxLength={USER_NAME_MAX}
            editable={!isBusy}
          />
          <TextField
            label="E-mail"
            hint="É com este e-mail que a pessoa entra no app."
            value={email}
            onChangeText={edit(setEmail)}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="done"
            onSubmitEditing={saveProfile}
            maxLength={USER_EMAIL_MAX}
            editable={!isBusy}
          />
        </>
      ),
    },
    password: {
      title: 'Redefinir senha',
      confirmLabel: 'Salvar nova senha',
      onConfirm: savePassword,
      body: (
        <>
          <PasswordField
            label="Nova senha"
            accessibilityLabel="Nova senha do usuário"
            value={password}
            editable={!isBusy}
            onChange={edit(setPassword)}
            onSubmit={savePassword}
          />
          <Text className="text-xs text-dev-textSecondary">
            Anote e envie a nova senha para a pessoa: ela não aparece de novo.
            A senha antiga deixa de valer para novos logins, mas quem já está
            conectado continua. Para bloquear na hora, desative a conta.
          </Text>
        </>
      ),
    },
    status: {
      title: user.isActive ? 'Desativar conta' : 'Reativar conta',
      confirmLabel: user.isActive ? 'Desativar' : 'Reativar',
      isDanger: user.isActive,
      onConfirm: () => void run(() => onSetStatus(!user.isActive)),
      body: (
        <Text className="text-sm leading-5 text-dev-textSecondary">
          {user.isActive
            ? 'A pessoa perde o acesso na hora, mesmo se estiver com o app aberto. Os estudos dela ficam guardados e você pode reativar a conta quando quiser.'
            : 'A pessoa volta a entrar com o mesmo e-mail e senha e encontra os estudos como estavam.'}
        </Text>
      ),
    },
    delete: {
      title: 'Excluir usuário',
      confirmLabel: 'Excluir tudo',
      isDanger: true,
      onConfirm: () => void run(onDelete),
      body: (
        <Text className="text-sm leading-5 text-dev-textSecondary">
          A conta e todos os dados de estudo da pessoa serão apagados:
          disciplinas, atividades, caderno de erros, metas, redações, links e
          tempo de estudo. Isso não pode ser desfeito.
          {user.isActive
            ? ' Para só bloquear o acesso, desative a conta.'
            : ''}
        </Text>
      ),
    },
  };
  const current = step === 'menu' ? null : steps[step];

  return (
    <AnimatedModal
      visible
      onRequestClose={close}
      backdropDisabled={isBusy}
      variant="dialog"
      keyboardAvoiding
    >
      <ModalPanel className="w-full max-w-[460px] overflow-hidden rounded-[24px] border border-dev-border bg-dev-surface">
        <ModalHeader
          title={current?.title ?? user.name}
          subtitle={current ? `${user.name} · ${user.email}` : user.email}
          onClose={close}
        />
        <ScrollView
          className="shrink"
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-4 p-5"
        >
          {current ? (
            <>
              {current.body}
              <FormError message={error} />
              <View className="flex-row flex-wrap justify-end gap-2">
                <ActionButton
                  label="Voltar"
                  variant="secondary"
                  disabled={isBusy}
                  onPress={() => goTo('menu')}
                />
                <ActionButton
                  label={isBusy ? 'Aguarde...' : current.confirmLabel}
                  variant={current.isDanger ? 'danger' : 'primary'}
                  disabled={isBusy}
                  onPress={current.onConfirm}
                />
              </View>
            </>
          ) : (
            <View className="gap-2">
              <MenuRow
                icon={Pencil}
                label="Editar dados"
                detail="Nome e e-mail de acesso"
                onPress={() => goTo('edit')}
              />
              <MenuRow
                icon={KeyRound}
                label="Redefinir senha"
                detail="Para quem esqueceu a senha"
                onPress={() => goTo('password')}
              />
              <MenuRow
                icon={user.isActive ? UserX : UserCheck}
                label={user.isActive ? 'Desativar conta' : 'Reativar conta'}
                detail={
                  user.isActive
                    ? 'Bloqueia o acesso e guarda os estudos'
                    : 'Libera o acesso novamente'
                }
                onPress={() => goTo('status')}
              />
              <MenuRow
                icon={Trash2}
                label="Excluir usuário"
                detail="Apaga a conta e todos os estudos"
                isDanger
                onPress={() => goTo('delete')}
              />
            </View>
          )}
        </ScrollView>
      </ModalPanel>
    </AnimatedModal>
  );
}
