import { Award, CalendarDays, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { Text, TextInput } from '../../../components/AppText';
import {
  KanbanBoard,
  KanbanCard,
  KanbanCardTag,
} from '../../../components/KanbanBoard';
import { useSearchText } from '../../../components/useSearchText';
import { useTheme } from '../../../theme/ThemeProvider';
import { Chip } from '../../errors/components/ErrorUi';
import {
  ESSAY_AREAS,
  ESSAY_AREA_MAP,
  ESSAY_STATUSES,
  type Essay,
  type EssayArea,
  type EssayStatus,
} from '../essayTypes';

interface EssayKanbanBoardProps {
  essays: Essay[];
  onOpenEssay: (essay: Essay) => void;
  onAddEssay: (status: EssayStatus) => void;
  onMoveStatus: (essayId: string, status: EssayStatus) => Promise<void>;
}

function formatShortDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(date)
    .replace('.', '');
}

export function EssayKanbanBoard({
  essays,
  onOpenEssay,
  onAddEssay,
  onMoveStatus,
}: EssayKanbanBoardProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState<EssayArea | null>(null);

  const normalizedQuery = useSearchText(query).trim().toLowerCase();
  const filteredEssays = useMemo(() => {
    return essays.filter((essay) => {
      if (selectedArea && essay.area !== selectedArea) return false;
      if (!normalizedQuery) return true;
      const areaLabel = ESSAY_AREA_MAP[essay.area].label.toLowerCase();
      return (
        essay.theme.toLowerCase().includes(normalizedQuery) ||
        areaLabel.includes(normalizedQuery) ||
        (essay.feedback?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [essays, normalizedQuery, selectedArea]);

  return (
    <View className="gap-4">
      {/* Barra de busca e filtro por área */}
      <View className="gap-2.5">
        <View className="flex-row flex-wrap items-center gap-2.5">
          <View className="min-w-[210px] max-w-[300px] flex-1 flex-row items-center gap-2 rounded-lg border border-dev-border bg-dev-surface/80 px-3">
            <Search color={colors.textSecondary} size={15} />
            <TextInput
              accessibilityLabel="Pesquisar tema"
              value={query}
              onChangeText={setQuery}
              placeholder="Pesquisar tema..."
              placeholderTextColor={colors.textSecondary}
              className="min-h-9 flex-1 text-xs text-dev-text"
            />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-1.5"
        >
          <Chip
            label="Todas as áreas"
            active={selectedArea === null}
            onPress={() => setSelectedArea(null)}
          />
          {ESSAY_AREAS.map((area) => (
            <Chip
              key={area.id}
              label={area.label}
              color={area.color}
              active={selectedArea === area.id}
              onPress={() =>
                setSelectedArea(selectedArea === area.id ? null : area.id)
              }
            />
          ))}
        </ScrollView>
      </View>

      <KanbanBoard
        columns={ESSAY_STATUSES}
        items={filteredEssays}
        getColumn={(essay) => essay.status}
        getTitle={(essay) => essay.theme}
        renderCard={(essay) => <EssayCard essay={essay} />}
        onOpen={onOpenEssay}
        onMove={(essay, status) => onMoveStatus(essay.id, status)}
        onAdd={onAddEssay}
        emptyLabel="Nenhuma redação"
        // Em telas largas, as cinco colunas cabem sem rolar.
        columnWidth={width >= 1200 ? 206 : 260}
      />
    </View>
  );
}

function EssayCard({ essay }: { essay: Essay }) {
  const { colors } = useTheme();
  const area = ESSAY_AREA_MAP[essay.area];
  return (
    <KanbanCard title={essay.theme}>
      <View className="flex-row items-center gap-1.5">
        <CalendarDays color={colors.textSecondary} size={13} />
        <Text className="text-xs text-dev-textSecondary">
          {formatShortDate(essay.createdAt)}
        </Text>
      </View>
      <KanbanCardTag label={area.label} color={area.color} />
      {essay.score !== undefined ? (
        <View className="flex-row items-center gap-1.5">
          <Award color={colors.textSecondary} size={13} />
          <Text className="text-xs text-dev-textSecondary">
            {essay.score}/1000
          </Text>
        </View>
      ) : null}
    </KanbanCard>
  );
}
