import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, ChevronRight, Target, Trash2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '../../components/AppText';
import { useTheme } from '../../theme/ThemeProvider';
import { addMonths, formatMonthTitle } from '../calendar/calendarUtils';
import {
  ActionButton,
  Badge,
  Card,
  CheckRow,
  Chip,
  EmptyText,
  FieldLabel,
  FormError,
  SectionTitle,
  showActionError,
  TextField,
} from '../errors/components/ErrorUi';
import { NotebookPage } from '../errors/components/NotebookPage';
import { useErrors } from '../errors/ErrorsProvider';
import type { MonthlyGoal } from '../errors/errorTypes';
import { getDateKey } from '../tasks/taskTypes';
import {
  STUDY_TRACK_MAP,
  STUDY_TRACKS,
  type StudyTrack,
} from '../tracks/trackTypes';
import { TrackFilter } from '../week/components/TrackFilter';
import { describeGoalProgress, GoalProgress } from './components/GoalProgress';

function MonthButton({
  label,
  onPress,
  children,
}: React.PropsWithChildren<{ label: string; onPress: () => void }>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary active:opacity-80"
    >
      {children}
    </Pressable>
  );
}

function GoalRow({
  goal,
  onToggle,
  onDelete,
}: {
  goal: MonthlyGoal;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const { colors } = useTheme();
  const track = goal.track ? STUDY_TRACK_MAP[goal.track] : null;
  return (
    <View className="flex-row items-center gap-2">
      <View className="min-w-0 flex-1">
        <CheckRow label={goal.text} checked={goal.done} onToggle={onToggle} />
      </View>
      <Badge
        label={track?.label ?? 'Geral'}
        color={track?.color ?? colors.textSecondary}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Excluir meta: ${goal.text}`}
        onPress={onDelete}
        className="h-10 w-10 items-center justify-center active:opacity-80"
      >
        <Trash2 color={colors.textSecondary} size={15} />
      </Pressable>
    </View>
  );
}

/** Metas mensais de todos os focos de estudo, em um lugar só. */
export function GoalsScreen() {
  const { colors } = useTheme();
  const { goals, addGoal, toggleGoal, deleteGoal } = useErrors();
  const [month, setMonth] = useState(() => addMonths(new Date(), 0));
  const [filter, setFilter] = useState<StudyTrack | null>(null);
  const [text, setText] = useState('');
  const [formTrack, setFormTrack] = useState<StudyTrack | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Ao vir da página de um foco, a tela abre no mês atual e filtrada nele.
  const { track: requested } = useLocalSearchParams<{ track?: string }>();
  const [lastRequested, setLastRequested] = useState<string | undefined>();
  if (requested !== lastRequested) {
    setLastRequested(requested);
    const track = STUDY_TRACKS.find((item) => item.id === requested)?.id;
    if (track) {
      changeFilter(track);
      setMonth(addMonths(new Date(), 0));
    }
  }
  // Consome o parâmetro, para o mesmo foco poder ser pedido de novo.
  useEffect(() => {
    if (requested) router.setParams({ track: undefined });
  }, [requested]);

  const monthKey = getDateKey(month).slice(0, 7);
  const monthTitle = formatMonthTitle(month);
  // Metas antigas, sem foco, valem para todos.
  const visible = goals.filter(
    (goal) =>
      goal.month === monthKey &&
      (!filter || !goal.track || goal.track === filter),
  );
  const pending = visible.filter((goal) => !goal.done);
  const done = visible.filter((goal) => goal.done);

  function changeFilter(track: StudyTrack | null) {
    setFilter(track);
    if (track) setFormTrack(track);
  }

  async function handleAdd() {
    if (!text.trim()) {
      setFormError('Escreva a meta antes de adicionar.');
      return;
    }
    if (!formTrack) {
      setFormError('Escolha o foco da meta.');
      return;
    }
    setFormError(null);
    setIsSaving(true);
    try {
      await addGoal(formTrack, monthKey, text);
      setText('');
      // A meta recém-criada não pode ficar escondida pelo filtro.
      if (filter && filter !== formTrack) setFilter(formTrack);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Não foi possível adicionar a meta.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  const renderGoals = (items: MonthlyGoal[]) =>
    items.map((goal) => (
      <GoalRow
        key={goal.id}
        goal={goal}
        onToggle={() => {
          toggleGoal(goal.id).catch(showActionError);
        }}
        onDelete={() => {
          deleteGoal(goal.id).catch(showActionError);
        }}
      />
    ));

  return (
    <NotebookPage
      title="Metas de estudos"
      subtitle="O que você quer alcançar em cada mês, de todos os focos."
      icon={Target}
      modals={null}
    >
      <TrackFilter value={filter} onChange={changeFilter} />

      <Card>
        <View className="flex-row items-center gap-2">
          <View className="min-w-0 flex-1">
            <SectionTitle
              title={monthTitle}
              subtitle={describeGoalProgress(visible)}
            />
          </View>
          <MonthButton
            label="Mês anterior"
            onPress={() => setMonth((value) => addMonths(value, -1))}
          >
            <ChevronLeft color={colors.text} size={17} />
          </MonthButton>
          <MonthButton
            label="Próximo mês"
            onPress={() => setMonth((value) => addMonths(value, 1))}
          >
            <ChevronRight color={colors.text} size={17} />
          </MonthButton>
        </View>

        <GoalProgress goals={visible} />

        {visible.length === 0 ? (
          <EmptyText>Adicione abaixo a primeira meta deste mês.</EmptyText>
        ) : (
          <View className="gap-1.5">{renderGoals(pending)}</View>
        )}
        {done.length > 0 ? (
          <View className="gap-1.5 border-t border-dev-border pt-3">
            <Text className="text-xs text-dev-textSecondary">Concluídas</Text>
            {renderGoals(done)}
          </View>
        ) : null}
      </Card>

      <Card>
        <TextField
          label={`Nova meta para ${monthTitle}`}
          value={text}
          onChangeText={(value) => {
            setText(value);
            setFormError(null);
          }}
          placeholder="Ex.: Zerar as pendências de Matemática"
          maxLength={200}
          returnKeyType="done"
          onSubmitEditing={() => void handleAdd()}
          editable={!isSaving}
        />
        <View className="gap-1.5">
          <FieldLabel>Foco</FieldLabel>
          <View className="flex-row flex-wrap gap-2">
            {STUDY_TRACKS.map((track) => (
              <Chip
                key={track.id}
                label={track.label}
                color={track.color}
                active={formTrack === track.id}
                onPress={() => {
                  setFormTrack(track.id);
                  setFormError(null);
                }}
              />
            ))}
          </View>
        </View>
        <FormError message={formError} />
        <View className="flex-row">
          <ActionButton
            label={isSaving ? 'Aguarde...' : 'Adicionar meta'}
            disabled={isSaving}
            onPress={() => void handleAdd()}
          />
        </View>
      </Card>
    </NotebookPage>
  );
}
