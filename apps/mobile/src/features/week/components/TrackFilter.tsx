import { Pressable, ScrollView } from 'react-native';

import { Text } from '../../../components/AppText';
import { STUDY_TRACKS, type StudyTrack } from '../../tracks/trackTypes';
import { useAccentBlock } from './useAccentBlock';

const OPTIONS: { id: StudyTrack | null; label: string }[] = [
  { id: null, label: 'Todos' },
  ...STUDY_TRACKS.map(({ id, label }) => ({ id, label })),
];

/** Filtra a Agenda por foco de estudo. `null` mostra tudo. */
export function TrackFilter({
  value,
  onChange,
}: {
  value: StudyTrack | null;
  onChange: (value: StudyTrack | null) => void;
}) {
  const accent = useAccentBlock();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="max-w-full grow-0 self-start rounded-full bg-dev-surface"
      contentContainerClassName="gap-1 p-1"
    >
      {OPTIONS.map((option) => {
        const isActive = option.id === value;
        return (
          <Pressable
            key={option.label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(option.id)}
            className={`min-h-10 justify-center rounded-full px-4 active:opacity-80 ${isActive ? accent.box : ''}`}
          >
            <Text
              className={`text-sm ${isActive ? accent.text : 'text-dev-textSecondary'}`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
