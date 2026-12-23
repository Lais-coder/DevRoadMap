import { X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text, TextInput } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { useTheme } from '../../../theme/ThemeProvider';
import { ModalPanel } from '../../errors/components/ErrorUi';
import { TrackSelect } from '../../tracks/components/TrackChips';
import type { StudyTrack } from '../../tracks/trackTypes';
import {
  ESSAY_AREAS,
  ESSAY_STATUSES,
  type Essay,
  type EssayArea,
  type EssayStatus,
  type NewEssay,
} from '../essayTypes';
import { JiraSelectButton } from '../../../components/JiraSelectButton';

interface EssayFormModalProps {
  visible: boolean;
  essay?: Essay;
  initialStatus?: EssayStatus;
  initialTrack?: StudyTrack;
  onClose: () => void;
  onSave: (data: NewEssay) => Promise<void>;
}

export function EssayFormModal({
  visible,
  essay,
  initialStatus,
  initialTrack,
  onClose,
  onSave,
}: EssayFormModalProps) {
  const { colors } = useTheme();
  const [theme, setTheme] = useState(essay?.theme ?? '');
  const [area, setArea] = useState<EssayArea>(essay?.area ?? 'social_issues');
  const [status, setStatus] = useState<EssayStatus>(
    essay?.status ?? initialStatus ?? 'start',
  );
  const [track, setTrack] = useState(essay ? essay.track : initialTrack);
  const [scoreText, setScoreText] = useState(
    essay?.score !== undefined ? String(essay.score) : '',
  );
  const [feedback, setFeedback] = useState(essay?.feedback ?? '');
  const [openDropdown, setOpenDropdown] = useState<'area' | 'status' | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const areaOptions = useMemo(
    () =>
      ESSAY_AREAS.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  const statusOptions = useMemo(
    () =>
      ESSAY_STATUSES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  async function handleSave() {
    const normalizedTheme = theme.trim();
    const normalizedFeedback = feedback.trim();
    const normalizedScore = scoreText.trim();

    if (!normalizedTheme) {
      setError('Informe o tema da redação.');
      return;
    }

    if (normalizedTheme.length > 200) {
      setError('O tema deve ter no máximo 200 caracteres.');
      return;
    }

    let parsedScore: number | undefined;
    if (essay && normalizedScore) {
      if (!/^\d+$/.test(normalizedScore)) {
        setError('Informe uma nota inteira entre 0 e 1000.');
        return;
      }
      const numeric = Number(normalizedScore);
      if (numeric < 0 || numeric > 1000) {
        setError('A nota deve ficar entre 0 e 1000.');
        return;
      }
      parsedScore = numeric;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSave({
        theme: normalizedTheme,
        area,
        track,
        status,
        score: parsedScore,
        feedback: normalizedFeedback || undefined,
      });
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar a redação.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AnimatedModal
      visible={visible}
      onRequestClose={onClose}
      backdropDisabled={isSaving}
      variant="dialog"
      keyboardAvoiding
    >
      <SafeAreaView
        edges={['top', 'bottom']}
        className="w-full max-w-[560px]"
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
                    {essay ? 'Editar redação' : 'Nova redação'}
                  </Text>
                  <Text className="text-sm text-dev-textSecondary">
                    Cadastre o tema, escolha a área e acompanhe seu avanço
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Fechar formulário"
                  onPress={onClose}
                  disabled={isSaving}
                  className="h-10 w-10 items-center justify-center rounded-full bg-dev-secondary"
                >
                  <X color={colors.textSecondary} size={19} />
                </Pressable>
              </View>

              <View className="gap-2">
                <Text className="text-sm text-dev-text">
                  Tema da redação
                </Text>
                <TextInput
                  accessibilityLabel="Tema da redação"
                  value={theme}
                  onChangeText={setTheme}
                  placeholder="Ex.: Desafios para a inclusão digital na educação brasileira"
                  placeholderTextColor={colors.placeholder}
                  maxLength={200}
                  multiline
                  textAlignVertical="top"
                  className="min-h-20 rounded-2xl border border-dev-border bg-dev-background px-4 py-3 text-base text-dev-text"
                />
              </View>

              <View className="gap-4 md:flex-row">
                <View className="flex-1 gap-2">
                  <Text className="text-sm text-dev-text">
                    Área temática
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Área temática"
                    options={areaOptions}
                    value={area}
                    open={openDropdown === 'area'}
                    fullWidth
                    onToggle={() =>
                      setOpenDropdown((current) =>
                        current === 'area' ? null : 'area',
                      )
                    }
                    onSelect={(nextArea) => {
                      setArea(nextArea);
                      setOpenDropdown(null);
                    }}
                  />
                </View>

                <View className="flex-1 gap-2">
                  <Text className="text-sm text-dev-text">
                    Status
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Status da redação"
                    options={statusOptions}
                    value={status}
                    open={openDropdown === 'status'}
                    fullWidth
                    onToggle={() =>
                      setOpenDropdown((current) =>
                        current === 'status' ? null : 'status',
                      )
                    }
                    onSelect={(nextStatus) => {
                      setStatus(nextStatus);
                      setOpenDropdown(null);
                    }}
                  />
                </View>
              </View>

              {initialTrack ? null : (
                <TrackSelect
                  value={track}
                  onChange={setTrack}
                  hint="A redação aparece na página escolhida."
                />
              )}

              {essay ? (
                <View className="gap-2">
                  <Text className="text-sm text-dev-text">
                    Nota (opcional, 0 a 1000)
                  </Text>
                  <TextInput
                    accessibilityLabel="Nota da redação"
                    value={scoreText}
                    onChangeText={setScoreText}
                    placeholder="Ex.: 920"
                    placeholderTextColor={colors.placeholder}
                    keyboardType="numeric"
                    maxLength={4}
                    className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                  />
                </View>
              ) : null}

              <View className="gap-2">
                <Text className="text-sm text-dev-text">
                  Observações da correção (opcional)
                </Text>
                <TextInput
                  accessibilityLabel="Observações da correção"
                  value={feedback}
                  onChangeText={setFeedback}
                  placeholder="Anotações sobre competências, repertório ou pontos a melhorar"
                  placeholderTextColor={colors.placeholder}
                  maxLength={1000}
                  multiline
                  textAlignVertical="top"
                  className="min-h-24 rounded-2xl border border-dev-border bg-dev-background px-4 py-3 text-base text-dev-text"
                />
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
                  onPress={onClose}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl border border-dev-border bg-dev-secondary active:opacity-80"
                >
                  <Text className="text-dev-text">Cancelar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void handleSave()}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl bg-dev-primary active:opacity-80"
                >
                  <Text className="text-dev-on-primary">
                    {isSaving ? 'Salvando...' : essay ? 'Salvar' : 'Criar'}
                  </Text>
                </Pressable>
              </View>
            </View>
        </ModalPanel>
      </SafeAreaView>
    </AnimatedModal>
  );
}
