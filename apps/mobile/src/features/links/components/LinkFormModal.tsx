import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedModal } from '../../../components/AnimatedModal';
import { DetailsToggle } from '../../../components/DetailsToggle';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  ActionButton,
  FormError,
  ModalHeader,
  ModalPanel,
  TextField,
} from '../../errors/components/ErrorUi';
import { isValidStudyLink } from '../../tasks/studyLink';
import { STUDY_TRACK_MAP, type StudyTrack } from '../../tracks/trackTypes';
import { getLinkHost, normalizeLinkUrl, type SavedLink } from '../linkTypes';
import { useSavedLinks } from '../SavedLinksProvider';

interface LinkFormModalProps {
  /** Sem `link`, cria um novo. */
  link?: SavedLink;
  track: StudyTrack;
  onClose: () => void;
}

/** Só o endereço é obrigatório: sem nome, vale o site do link. */
export function LinkFormModal({ link, track, onClose }: LinkFormModalProps) {
  const { colors } = useTheme();
  const { links, addLink, updateLink } = useSavedLinks();
  const [url, setUrl] = useState(link?.url ?? '');
  const [title, setTitle] = useState(link?.title ?? '');
  const [note, setNote] = useState(link?.note ?? '');
  const [areDetailsVisible, setAreDetailsVisible] = useState(
    Boolean(link?.note),
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    const normalizedUrl = normalizeLinkUrl(url);
    const host = getLinkHost(normalizedUrl);
    if (!normalizedUrl) {
      setError('Cole o endereço do link.');
      return;
    }
    if (!isValidStudyLink(normalizedUrl) || !host.includes('.')) {
      setError('Endereço inválido. Ex.: https://www.site.com/livro');
      return;
    }
    const duplicate = links.find(
      (item) =>
        item.id !== link?.id &&
        item.track === track &&
        item.url === normalizedUrl,
    );
    if (duplicate) {
      setError(`Este link já está salvo como "${duplicate.title}".`);
      return;
    }

    const data = {
      track,
      url: normalizedUrl,
      title: title.trim() || host.slice(0, 200),
      note: note.trim() || undefined,
    };
    setError(null);
    setIsSaving(true);
    try {
      if (link) await updateLink(link.id, data);
      else await addLink(data);
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar o link.',
      );
      setIsSaving(false);
    }
  }

  return (
    <AnimatedModal
      visible
      onRequestClose={onClose}
      backdropDisabled={isSaving}
      keyboardAvoiding
    >
      <SafeAreaView className="w-full max-w-[560px]">
        <ModalPanel className="overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
          <ModalHeader
            title={link ? 'Editar link' : 'Novo link'}
            subtitle={`Links de ${STUDY_TRACK_MAP[track].label}`}
            onClose={onClose}
          />
          <ScrollView
            className="shrink px-5 py-4"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-5 pb-6">
              <TextField
                label="Link *"
                value={url}
                onChangeText={setUrl}
                placeholder="Cole o endereço aqui"
                placeholderTextColor={colors.placeholder}
                autoFocus={!link}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                maxLength={2048}
              />
              <TextField
                label="Nome (opcional)"
                value={title}
                onChangeText={setTitle}
                placeholder="Ex.: Prova do ENEM 2025, 1º dia"
                placeholderTextColor={colors.placeholder}
                maxLength={200}
              />
              <DetailsToggle
                expanded={areDetailsVisible}
                onToggle={() => setAreDetailsVisible((value) => !value)}
              />
              {areDetailsVisible ? (
                <TextField
                  label="Observação"
                  value={note}
                  onChangeText={setNote}
                  placeholder="Ex.: Capítulos 3 a 5, senha do arquivo, gabarito no fim"
                  placeholderTextColor={colors.placeholder}
                  maxLength={500}
                  multiline
                />
              ) : null}
            </View>
          </ScrollView>
          <View className="gap-3 border-t border-dev-border px-5 py-4">
            <FormError message={error} />
            <View className="flex-row justify-end gap-3">
              <ActionButton
                label="Cancelar"
                variant="secondary"
                disabled={isSaving}
                onPress={onClose}
              />
              <ActionButton
                label={isSaving ? 'Salvando...' : 'Salvar link'}
                disabled={isSaving}
                onPress={() => void handleSave()}
              />
            </View>
          </View>
        </ModalPanel>
      </SafeAreaView>
    </AnimatedModal>
  );
}
