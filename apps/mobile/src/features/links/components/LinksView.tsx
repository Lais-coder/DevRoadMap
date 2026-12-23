import { ExternalLink, Link2, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useSearchText } from '../../../components/useSearchText';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  ActionButton,
  Card,
  EmptyText,
  showActionError,
  TextField,
} from '../../errors/components/ErrorUi';
import { ConfirmActionModal } from '../../subjects/components/ConfirmActionModal';
import { openSafeStudyLink } from '../../tasks/studyLink';
import { STUDY_TRACK_MAP, type StudyTrack } from '../../tracks/trackTypes';
import { getLinkLabel, type SavedLink } from '../linkTypes';
import { useSavedLinks } from '../SavedLinksProvider';
import { LinkFormModal } from './LinkFormModal';

/** Sem acentos e maiúsculas, para a busca achar "matematica". */
function toSearchText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Links guardados de um foco: livros, provas e outros materiais. */
export function LinksView({ track }: { track: StudyTrack }) {
  const { colors } = useTheme();
  const { links, isLoading, loadError, reload, deleteLink } = useSavedLinks();
  const [search, setSearch] = useState('');
  const searchText = useSearchText(search);
  const [form, setForm] = useState<{ link?: SavedLink } | null>(null);
  const [toDelete, setToDelete] = useState<SavedLink | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return (
      <View className="items-center py-16">
        <ActivityIndicator color={colors.primaryLight} size="large" />
      </View>
    );
  }
  if (loadError) {
    return (
      <Card>
        <Text className="text-center text-sm text-dev-danger">{loadError}</Text>
        <ActionButton
          label="Tentar novamente"
          variant="secondary"
          onPress={() => void reload()}
        />
      </Card>
    );
  }

  const ownLinks = links.filter((item) => item.track === track);
  const query = toSearchText(searchText.trim());
  const visibleLinks = ownLinks.filter((item) =>
    toSearchText(`${item.title} ${item.url} ${item.note ?? ''}`).includes(
      query,
    ),
  );

  async function handleDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await deleteLink(toDelete.id);
      setToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <View className="gap-5">
      <View className="flex-row justify-end">
        <ActionButton
          label="Novo link"
          icon={<Plus color={colors.onPrimary} size={16} />}
          onPress={() => setForm({})}
        />
      </View>

      {ownLinks.length === 0 ? (
        <Card>
          <EmptyText>
            {`Guarde aqui os links de livros, provas e outros materiais de ${STUDY_TRACK_MAP[track].label} para abrir com um toque.`}
          </EmptyText>
        </Card>
      ) : (
        <>
          <TextField
            label="Buscar"
            value={search}
            onChangeText={setSearch}
            placeholder="Nome, site ou observação"
            placeholderTextColor={colors.placeholder}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {visibleLinks.length === 0 ? (
            <Card>
              <EmptyText>Nenhum link encontrado.</EmptyText>
            </Card>
          ) : (
            <View className="gap-3">
              {visibleLinks.map((item) => (
                <LinkCard
                  key={item.id}
                  link={item}
                  onEdit={() => setForm({ link: item })}
                  onDelete={() => setToDelete(item)}
                />
              ))}
            </View>
          )}
        </>
      )}

      {form ? (
        <LinkFormModal
          link={form.link}
          track={track}
          onClose={() => setForm(null)}
        />
      ) : null}
      <ConfirmActionModal
        visible={toDelete !== null}
        title="Excluir link?"
        message={
          toDelete
            ? `"${toDelete.title}" sairá dos links de ${STUDY_TRACK_MAP[track].label}.`
            : ''
        }
        isLoading={isDeleting}
        onCancel={() => setToDelete(null)}
        onConfirm={() => void handleDelete()}
      />
    </View>
  );
}

function LinkCard({
  link,
  onEdit,
  onDelete,
}: {
  link: SavedLink;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Card className="flex-row items-center">
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Abrir ${link.title}`}
        onPress={() => {
          openSafeStudyLink(link.url).catch(showActionError);
        }}
        className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-80"
      >
        <View className="h-11 w-11 items-center justify-center rounded-2xl border border-dev-border bg-dev-secondary">
          <Link2 color={colors.primaryLight} size={20} />
        </View>
        <View className="min-w-0 flex-1 gap-1">
          <View className="flex-row items-center gap-2">
            <Text
              numberOfLines={2}
              className="shrink text-[15px] text-dev-text"
            >
              {link.title}
            </Text>
            <ExternalLink color={colors.textSecondary} size={14} />
          </View>
          <Text numberOfLines={1} className="text-xs text-dev-textSecondary">
            {getLinkLabel(link.url)}
          </Text>
          {link.note ? (
            <Text
              numberOfLines={2}
              className="text-xs leading-5 text-dev-textSecondary"
            >
              {link.note}
            </Text>
          ) : null}
        </View>
      </Pressable>
      <View className="flex-row gap-1">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Editar ${link.title}`}
          onPress={onEdit}
          className="h-10 w-10 items-center justify-center rounded-xl active:bg-dev-secondary"
        >
          <Pencil color={colors.textSecondary} size={17} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Excluir ${link.title}`}
          onPress={onDelete}
          className="h-10 w-10 items-center justify-center rounded-xl active:bg-dev-secondary"
        >
          <Trash2 color={colors.textSecondary} size={17} />
        </Pressable>
      </View>
    </Card>
  );
}
