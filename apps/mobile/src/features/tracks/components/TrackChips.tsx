import { View } from 'react-native';

import { Text } from '../../../components/AppText';
import { Chip, FieldLabel } from '../../errors/components/ErrorUi';
import { STUDY_TRACKS, type StudyTrack } from '../trackTypes';

/** Foco de um item (atividade, questão ou redação): um só, ou nenhum. */
export function TrackSelect({
  value,
  onChange,
  hint = 'Sem escolha, vale o foco da disciplina.',
  required = false,
}: {
  value: StudyTrack | undefined;
  onChange: (track: StudyTrack | undefined) => void;
  hint?: string;
  /** Obrigatório: dá para trocar de foco, mas não para ficar sem. */
  required?: boolean;
}) {
  return (
    <View className="gap-2">
      <FieldLabel>{required ? 'Foco de estudo *' : 'Foco de estudo'}</FieldLabel>
      <View className="flex-row flex-wrap gap-2">
        {STUDY_TRACKS.map((track) => (
          <Chip
            key={track.id}
            label={track.label}
            color={track.color}
            active={value === track.id}
            onPress={() =>
              onChange(
                value === track.id && !required ? undefined : track.id,
              )
            }
          />
        ))}
      </View>
      <Text className="text-xs text-dev-textSecondary">{hint}</Text>
    </View>
  );
}

/** Focos de uma disciplina: ela pode aparecer em várias páginas. */
export function TrackMultiSelect({
  value,
  onChange,
}: {
  value: StudyTrack[];
  onChange: (tracks: StudyTrack[]) => void;
}) {
  return (
    <View className="gap-2">
      <FieldLabel>Em quais páginas ela aparece?</FieldLabel>
      <View className="flex-row flex-wrap gap-2">
        {STUDY_TRACKS.map((track) => {
          const active = value.includes(track.id);
          return (
            <Chip
              key={track.id}
              label={track.label}
              color={track.color}
              active={active}
              onPress={() =>
                onChange(
                  active
                    ? value.filter((id) => id !== track.id)
                    : [...value, track.id],
                )
              }
            />
          );
        })}
      </View>
      <Text className="text-xs text-dev-textSecondary">
        Escolha uma ou mais. O progresso é o mesmo em todas.
      </Text>
    </View>
  );
}
