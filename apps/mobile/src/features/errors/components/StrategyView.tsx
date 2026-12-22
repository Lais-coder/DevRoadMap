import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { addMonths, formatMonthTitle } from '../../calendar/calendarUtils';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { getDateKey } from '../../tasks/taskTypes';
import type { StudyTrack } from '../../tracks/trackTypes';
import {
  getMonthlyResults,
  groupByContent,
  PRIORITY_META,
  type ContentPriority,
} from '../errorInsights';
import { countRecurrences, isMastered } from '../errorSchedule';
import { useErrors } from '../ErrorsProvider';
import { ERROR_STATUS_MAP, type ErrorQuestion } from '../errorTypes';
import {
  ActionButton,
  BarRow,
  Badge,
  Card,
  CheckRow,
  EmptyText,
  SectionTitle,
  showActionError,
  StatTile,
  TextField,
} from './ErrorUi';

const PRIORITIES: ContentPriority[] = ['high', 'medium', 'low'];

function QuestionRows({
  items,
  empty,
  detail,
  onOpen,
}: {
  items: ErrorQuestion[];
  empty: string;
  detail: (item: ErrorQuestion) => string;
  onOpen: (item: ErrorQuestion) => void;
}) {
  if (items.length === 0) return <EmptyText>{empty}</EmptyText>;
  return items.map((item) => (
    <Pressable
      key={item.id}
      accessibilityRole="button"
      onPress={() => onOpen(item)}
      className="gap-1.5 rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 active:opacity-80"
    >
      <Text className="text-sm text-dev-text" numberOfLines={2}>
        Nº {item.number} · {item.title}
      </Text>
      <View className="flex-row flex-wrap items-center gap-2">
        <Badge
          label={ERROR_STATUS_MAP[item.status].label}
          color={ERROR_STATUS_MAP[item.status].color}
        />
        <Text className="text-xs text-dev-textSecondary">{detail(item)}</Text>
      </View>
    </Pressable>
  ));
}

/** Análise estratégica: prioridades, recorrentes, chutes e avaliação mensal. */
export function StrategyView({
  errors,
  track,
  onOpen,
}: {
  errors: ErrorQuestion[];
  track: StudyTrack;
  onOpen: (item: ErrorQuestion) => void;
}) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const { goals, addGoal, toggleGoal, deleteGoal } = useErrors();
  const [month, setMonth] = useState(() => addMonths(new Date(), 0));
  const [goalText, setGoalText] = useState('');

  const contents = useMemo(
    () => groupByContent(errors, subjects, topics),
    [errors, subjects, topics],
  );
  const { current, previous } = useMemo(
    () => ({
      current: getMonthlyResults(errors, subjects, month),
      previous: getMonthlyResults(errors, subjects, addMonths(month, -1)),
    }),
    [errors, month, subjects],
  );

  const recurrent = errors
    .filter((item) => countRecurrences(item) > 0)
    .sort((a, b) => countRecurrences(b) - countRecurrences(a));
  const guessed = errors.filter(
    (item) =>
      (item.kind === 'guessed' || item.kind === 'insecure') &&
      !isMastered(item),
  );
  const mastered = contents.filter((group) => group.open === 0).length;
  const nextMonth = addMonths(month, 1);
  const goalMonth = getDateKey(nextMonth).slice(0, 7);
  const monthKey = getDateKey(month).slice(0, 7);
  const goalSections = [
    { key: monthKey, title: `Metas de ${formatMonthTitle(month)}` },
    { key: goalMonth, title: `Metas de ${formatMonthTitle(nextMonth)}` },
  ];

  async function handleAddGoal() {
    try {
      await addGoal(track, goalMonth, goalText);
      setGoalText('');
    } catch (error) {
      showActionError(error);
    }
  }

  return (
    <View className="gap-4">
      <View className="gap-4 md:flex-row md:items-start">
        {PRIORITIES.map((priority) => {
          const meta = PRIORITY_META[priority];
          const items = contents.filter((item) => item.priority === priority);
          return (
            <Card key={priority} className="md:flex-1">
              <View className="flex-row items-start gap-2">
                <View
                  className="mt-1.5 h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                <View className="flex-1">
                  <SectionTitle title={meta.label} subtitle={meta.description} />
                </View>
              </View>
              {items.length === 0 ? (
                <EmptyText>Nenhum conteúdo.</EmptyText>
              ) : (
                items.map((group) => (
                  <View key={group.key}>
                    <Text className="text-sm text-dev-text">
                      {group.label}
                    </Text>
                    <Text className="text-xs text-dev-textSecondary">
                      {group.subjectName} · {group.total}{' '}
                      {group.total === 1 ? 'questão' : 'questões'}
                    </Text>
                  </View>
                ))
              )}
            </Card>
          );
        })}
      </View>

      <View className="gap-4 md:flex-row md:items-start">
        <Card className="md:flex-1">
          <SectionTitle
            title="Banco de erros recorrentes"
            subtitle="Questões erradas de novo nas revisões"
          />
          <QuestionRows
            items={recurrent}
            empty="Nenhum erro se repetiu até agora."
            detail={(item) => `Erro repetido ${countRecurrences(item)}x`}
            onOpen={onOpen}
          />
        </Card>
        <Card className="md:flex-1">
          <SectionTitle
            title="Acertos por chute e insegurança"
            subtitle="Ficam aqui até você explicar o conteúdo e resolver semelhantes"
          />
          <QuestionRows
            items={guessed}
            empty="Nenhuma questão em acompanhamento."
            detail={(item) =>
              item.kind === 'guessed' ? 'Acerto no chute' : 'Insegurança'
            }
            onOpen={onOpen}
          />
        </Card>
      </View>

      <Card>
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1">
            <SectionTitle
              title="Avaliação mensal"
              subtitle={formatMonthTitle(month)}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mês anterior"
            onPress={() => setMonth((value) => addMonths(value, -1))}
            className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary active:opacity-80"
          >
            <ChevronLeft color={colors.text} size={17} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próximo mês"
            onPress={() => setMonth((value) => addMonths(value, 1))}
            className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary active:opacity-80"
          >
            <ChevronRight color={colors.text} size={17} />
          </Pressable>
        </View>

        <View className="flex-row flex-wrap gap-3">
          <StatTile
            label="Acertos nas revisões"
            value={
              current.successRate === undefined
                ? '—'
                : `${current.successRate}%`
            }
            detail={`${current.successes} de ${current.attempts} · mês anterior: ${previous.successRate === undefined ? '—' : `${previous.successRate}%`}`}
          />
          <StatTile
            label="Erros repetidos"
            value={current.repeated}
            detail={`Mês anterior: ${previous.repeated}`}
          />
          <StatTile
            label="Conteúdos dominados"
            value={mastered}
            detail="Situação atual"
          />
          <StatTile
            label="Conteúdos pendentes"
            value={contents.length - mastered}
            detail="Situação atual"
          />
        </View>

        <SectionTitle
          title="Disciplinas que precisam de maior dedicação"
          subtitle="Questões registradas e erros repetidos no mês"
        />
        {current.bySubject.length === 0 ? (
          <EmptyText>Nenhum erro neste mês.</EmptyText>
        ) : (
          current.bySubject.map((item) => (
            <BarRow
              key={item.key}
              label={item.label}
              detail={String(item.count)}
              value={item.count}
              max={current.bySubject[0].count}
              color={colors.primary}
            />
          ))
        )}

        {goalSections.map((section) => {
          const items = goals.filter(
            (goal) =>
              goal.month === section.key &&
              (!goal.track || goal.track === track),
          );
          return (
            <View key={section.key} className="gap-1.5 pt-2">
              <SectionTitle title={section.title} />
              {items.length === 0 ? (
                <EmptyText>Nenhuma meta definida.</EmptyText>
              ) : (
                items.map((goal) => (
                  <View key={goal.id} className="flex-row items-center gap-2">
                    <View className="flex-1">
                      <CheckRow
                        label={goal.text}
                        checked={goal.done}
                        onToggle={() => {
                          toggleGoal(goal.id).catch(showActionError);
                        }}
                      />
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Excluir meta: ${goal.text}`}
                      onPress={() => {
                        deleteGoal(goal.id).catch(showActionError);
                      }}
                      className="h-10 w-10 items-center justify-center"
                    >
                      <Trash2 color={colors.textSecondary} size={15} />
                    </Pressable>
                  </View>
                ))
              )}
            </View>
          );
        })}
        <TextField
          label={`Nova meta para ${formatMonthTitle(nextMonth)}`}
          value={goalText}
          onChangeText={setGoalText}
          placeholder="Ex.: Zerar as pendências de Matemática"
          maxLength={200}
        />
        <View className="flex-row">
          <ActionButton
            label="Adicionar meta"
            variant="secondary"
            onPress={() => void handleAddGoal()}
          />
        </View>
      </Card>
    </View>
  );
}
