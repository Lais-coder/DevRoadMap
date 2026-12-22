import {
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  Route,
  UserPlus,
  Users,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { FadeInView } from '../../components/FadeInView';
import { useTheme } from '../../theme/ThemeProvider';
import { AccountSignOut } from '../auth/components/AccountSignOut';
import { useApi } from '../auth/useApi';
import type {
  ManagedUser,
  NewUserInput,
  UserProfileInput,
} from './adminTypes';
import {
  createUser,
  deleteUser,
  listUsers,
  resetUserPassword,
  setUserStatus,
  updateUser,
} from './adminUsersApi';
import { CreateUserModal } from './components/CreateUserModal';
import { ManageUserModal } from './components/ManageUserModal';

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

function sortByName(users: ManagedUser[]) {
  return [...users].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

function UserRow({
  user,
  onPress,
}: {
  user: ManagedUser;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Gerenciar ${user.name}, ${user.isActive ? 'ativo' : 'desativado'}`}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl border border-dev-border bg-dev-background px-4 py-3 active:opacity-80"
    >
      <View className="h-10 w-10 items-center justify-center rounded-full bg-dev-primary/25">
        <Text className="text-base font-bold text-dev-primaryLight">
          {user.name.trim().charAt(0).toUpperCase()}
        </Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-[15px] font-semibold text-dev-text">
          {user.name}
        </Text>
        <Text numberOfLines={1} className="text-xs text-dev-textSecondary">
          {user.email}
        </Text>
        <Text className="mt-0.5 text-[11px] text-dev-textSecondary">
          Criado em {formatDate(user.createdAt)}
        </Text>
      </View>
      <View
        className={[
          'rounded-full px-2.5 py-1',
          user.isActive ? 'bg-dev-success/20' : 'bg-dev-danger/15',
        ].join(' ')}
      >
        <Text
          className={[
            'text-[11px] font-semibold',
            user.isActive ? 'text-dev-success' : 'text-dev-danger',
          ].join(' ')}
        >
          {user.isActive ? 'Ativo' : 'Desativado'}
        </Text>
      </View>
      <ChevronRight color={colors.textSecondary} size={16} />
    </Pressable>
  );
}

/** Área do administrador: lista, cadastro e gestão de usuários. */
export function AdminHomeScreen() {
  const { colors } = useTheme();
  // Sessão inválida: o useApi já volta para o login com o aviso.
  const api = useApi();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isCreateVisible, setIsCreateVisible] = useState(false);
  const [managedUser, setManagedUser] = useState<ManagedUser | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Incrementar refaz a busca (botão "Tentar novamente").
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    listUsers(api)
      .then((result) => {
        if (!cancelled) setUsers(sortByName(result));
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar os usuários.',
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [api, reloadKey]);

  function retryLoad() {
    setIsLoading(true);
    setLoadError(null);
    setReloadKey((key) => key + 1);
  }

  // Nas ações abaixo, um erro da API é exibido pelo próprio modal.
  async function handleCreate(input: NewUserInput) {
    const created = await createUser(api, input);
    setUsers((current) => sortByName([...current, created]));
    setSuccessMessage(`Usuário ${created.name} cadastrado com sucesso.`);
  }

  function finishManaging(message: string) {
    setManagedUser(null);
    setSuccessMessage(message);
  }

  function replaceUser(updated: ManagedUser) {
    setUsers((current) =>
      sortByName(
        current.map((user) => (user.id === updated.id ? updated : user)),
      ),
    );
  }

  async function handleEdit(id: string, input: UserProfileInput) {
    const updated = await updateUser(api, id, input);
    replaceUser(updated);
    finishManaging(`Dados de ${updated.name} atualizados.`);
  }

  async function handleResetPassword(user: ManagedUser, password: string) {
    await resetUserPassword(api, user.id, password);
    finishManaging(`Senha de ${user.name} redefinida.`);
  }

  async function handleSetStatus(id: string, isActive: boolean) {
    const updated = await setUserStatus(api, id, isActive);
    replaceUser(updated);
    finishManaging(
      `Conta de ${updated.name} ${isActive ? 'reativada' : 'desativada'}.`,
    );
  }

  async function handleDelete(user: ManagedUser) {
    await deleteUser(api, user.id);
    setUsers((current) => current.filter((item) => item.id !== user.id));
    finishManaging(`Usuário ${user.name} excluído.`);
  }

  return (
    <View className="flex-1 bg-dev-background">
      <AmbientBackdrop />
      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
        <View className="flex-row items-center gap-3 border-b border-dev-border bg-dev-surface px-5 py-4">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary">
            <Route color={colors.primaryLight} size={21} />
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-extrabold text-dev-text">
              Dev<Text className="text-dev-primaryLight">Roadmap</Text>
            </Text>
            <Text className="mt-0.5 text-[10px] font-semibold tracking-[1.2px] text-dev-textSecondary">
              ÁREA DO ADMINISTRADOR
            </Text>
          </View>
        </View>

        <ScrollView contentContainerClassName="flex-grow items-center px-5 py-6">
          <FadeInView style={{ width: '100%', maxWidth: 640 }}>
            <View className="gap-5">
              <View className="gap-4 rounded-3xl border border-dev-border bg-dev-surface p-5">
                <View className="flex-row flex-wrap items-center gap-3">
                  <View className="min-w-[180px] flex-1 flex-row items-center gap-3">
                    <Users color={colors.primaryLight} size={22} />
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-dev-text">
                        Usuários
                      </Text>
                      <Text className="text-xs text-dev-textSecondary">
                        {isLoading
                          ? 'Carregando...'
                          : `${users.length} ${users.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados'}`}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Cadastrar novo usuário"
                    onPress={() => {
                      setSuccessMessage(null);
                      setIsCreateVisible(true);
                    }}
                    className="min-h-10 flex-row items-center gap-1.5 rounded-xl bg-dev-primary px-4 active:opacity-80"
                  >
                    <UserPlus color={colors.onPrimary} size={17} />
                    <Text className="text-sm font-bold text-dev-on-primary">
                      Novo usuário
                    </Text>
                  </Pressable>
                </View>

                {successMessage && (
                  <View
                    accessibilityRole="alert"
                    className="flex-row items-center gap-2 rounded-2xl border border-dev-success/40 bg-dev-success/10 px-4 py-3"
                  >
                    <CheckCircle2 color={colors.success} size={17} />
                    <Text className="flex-1 text-sm text-dev-success">
                      {successMessage}
                    </Text>
                  </View>
                )}

                {isLoading ? (
                  <View className="items-center py-8">
                    <ActivityIndicator color={colors.primaryLight} />
                  </View>
                ) : loadError ? (
                  <View className="items-center gap-3 rounded-2xl border border-dev-danger/40 bg-dev-background px-4 py-5">
                    <Text accessibilityRole="alert" className="text-center text-sm text-dev-danger">
                      {loadError}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      onPress={retryLoad}
                      className="min-h-10 flex-row items-center gap-1.5 rounded-xl bg-dev-secondary px-4 active:opacity-80"
                    >
                      <RefreshCw color={colors.text} size={15} />
                      <Text className="text-sm font-semibold text-dev-text">
                        Tentar novamente
                      </Text>
                    </Pressable>
                  </View>
                ) : users.length === 0 ? (
                  <View className="items-center gap-2 rounded-2xl bg-dev-secondary/60 px-4 py-8">
                    <UserPlus color={colors.textSecondary} size={26} />
                    <Text className="text-center text-sm font-semibold text-dev-text">
                      Nenhum usuário cadastrado ainda
                    </Text>
                    <Text className="text-center text-xs text-dev-textSecondary">
                      Toque em “Novo usuário” para criar o primeiro acesso.
                    </Text>
                  </View>
                ) : (
                  <View className="gap-2">
                    {users.map((user) => (
                      <UserRow
                        key={user.id}
                        user={user}
                        onPress={() => {
                          setSuccessMessage(null);
                          setManagedUser(user);
                        }}
                      />
                    ))}
                  </View>
                )}
              </View>

              <View className="rounded-3xl border border-dev-border bg-dev-surface p-4">
                <AccountSignOut />
              </View>
            </View>
          </FadeInView>
        </ScrollView>
      </SafeAreaView>

      <CreateUserModal
        visible={isCreateVisible}
        onClose={() => setIsCreateVisible(false)}
        onSubmit={handleCreate}
      />
      {managedUser ? (
        <ManageUserModal
          key={managedUser.id}
          user={managedUser}
          onClose={() => setManagedUser(null)}
          onEdit={(input) => handleEdit(managedUser.id, input)}
          onResetPassword={(password) =>
            handleResetPassword(managedUser, password)
          }
          onSetStatus={(isActive) => handleSetStatus(managedUser.id, isActive)}
          onDelete={() => handleDelete(managedUser)}
        />
      ) : null}
    </View>
  );
}
