import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import {
  getPerformance,
  getWeeklyEvolution,
  getWeekRange,
  groupByContent,
} from '../errorInsights';
import { formatDateKey } from '../errorSchedule';
import type { ErrorQuestion } from '../errorTypes';
import {
  BarRow,
  Card,
  Chip,
  EmptyText,
  SectionTitle,
  StatTile,
} from './ErrorUi';

type Period = 'week' | 'last_week' | 'all';

const PERIODS: { id: Period; label: string }[] = [
  { id: 'week', label: 'Esta semana' },
  { id: 'last_week', label: 'Semana passada' },
  { id: 'all', label: 'Todo o período' },
];

const CHART_HEIGHT = 120;

/** Etapa 5: acompanhamento semanal de desempenho. */
export function PerformanceView({ errors }: { errors: ErrorQuestion[] }) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const [period, setPeriod] = useState<Period>('week');
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);

  const data = useMemo(() => {
    const now = new Date();
    const range =
      period === 'all'
        ? undefined
        : getWeekRange(now, period === 'week' ? 0 : -1);
    return {
      range,
      performance: getPerformance(errors, subjects, topics, range),
      evolution: getWeeklyEvolution(errors, now),
      toStudy: groupByContent(errors, subjects, topics).filter(
        (group) => group.open > 0,
      ),
    };
  }, [errors, period, subjects, topics]);

  const { performance, evolution, range, toStudy } = data;
  const maxWeek = Math.max(1, ...evolution.map((week) => week.count));
  const activeWeek =
    evolution.find((week) => week.start === selectedWeek) ??
    evolution[evolution.length - 1];
  const maxSubject = performance.bySubject[0]?.count ?? 0;
  const maxCategory = performance.byCategory[0]?.count ?? 0;

  return (
    <View className="gap-4">
      <View className="gap-2">
        <View className="flex-row flex-wrap gap-2">
          {PERIODS.map((item) => (
            <Chip
              key={item.id}
              label={item.label}
              active={period === item.id}
              onPress={() => setPeriod(item.id)}
            />
          ))}
        </View>
        {range ? (
          <Text className="text-xs text-dev-textSecondary">
            {formatDateKey(range.start)} a {formatDateKey(range.end)}
          </Text>
        ) : null}
      </View>

      <View className="flex-row flex-wrap gap-3">
        <StatTile
          label="Questões registradas"
          value={performance.registered}
        />
        <StatTile
          label="Recuperadas nas revisões"
          value={performance.recovered}
        />
        <StatTile label="Erros repetidos" value={performance.repeated} />
        <StatTile
          label="Sem diagnóstico"
          value={performance.undiagnosed}
          detail="Ainda sem motivo definido"
        />
      </View>

      <View className="gap-4 md:flex-row md:items-start">
        <Card className="md:flex-1">
          <SectionTitle
            title="Erros por disciplina"
            subtitle="Questões registradas e erros repetidos"
          />
          {performance.bySubject.length === 0 ? (
            <EmptyText>Nenhum erro neste período.</EmptyText>
          ) : (
            performance.bySubject.map((item) => (
              <BarRow
                key={item.key}
                label={item.label}
                detail={String(item.count)}
                value={item.count}
                max={maxSubject}
                color={colors.primary}
              />
            ))
          )}
        </Card>
        <Card className="md:flex-1">
          <SectionTitle title="Tipos de erro mais frequentes" />
          {performance.byCategory.length === 0 ? (
            <EmptyText>Nenhum erro diagnosticado neste período.</EmptyText>
          ) : (
            performance.byCategory.map((item) => (
              <BarRow
                key={item.key}
                label={item.label}
                detail={String(item.count)}
                value={item.count}
                max={maxCategory}
                color={colors.primary}
              />
            ))
          )}
        </Card>
      </View>

      <Card>
        <SectionTitle
          title="Evolução dos erros por semana"
          subtitle={`${formatDateKey(activeWeek.start)} a ${formatDateKey(activeWeek.end)}: ${activeWeek.count} ${activeWeek.count === 1 ? 'erro' : 'erros'}`}
        />
        <View className="flex-row items-end border-b border-dev-border">
          {evolution.map((week) => (
            <Pressable
              key={week.start}
              accessibilityRole="button"
              accessibilityLabel={`Semana de ${formatDateKey(week.start)}: ${week.count} erros`}
              onPress={() => setSelectedWeek(week.start)}
              onHoverIn={() => setSelectedWeek(week.start)}
              className="flex-1 items-center justify-end gap-1"
              style={{ height: CHART_HEIGHT + 24 }}
            >
              <Text className="text-xs text-dev-text">
                {week.count}
              </Text>
              <View
                className="w-6 rounded-t"
                style={{
                  height: (week.count / maxWeek) * CHART_HEIGHT,
                  backgroundColor: colors.primary,
                  opacity: week.start === activeWeek.start ? 1 : 0.6,
                }}
              />
            </Pressable>
          ))}
        </View>
        <View className="flex-row">
          {evolution.map((week) => (
            <Text
              key={week.start}
              className="flex-1 text-center text-[10px] text-dev-textSecondary"
            >
              {week.start.slice(8)}/{week.start.slice(5, 7)}
            </Text>
          ))}
        </View>
      </Card>

      <View className="gap-4 md:flex-row md:items-start">
        <Card className="md:flex-1">
          <SectionTitle title="Assuntos com maior dificuldade" />
          {performance.hardestContents.length === 0 ? (
            <EmptyText>Nenhum erro neste período.</EmptyText>
          ) : (
            performance.hardestContents.map((group) => (
              <View key={group.key} className="gap-0.5">
                <Text className="text-sm text-dev-text">
                  {group.label}
                </Text>
                <Text className="text-xs text-dev-textSecondary">
                  {group.subjectName} · {group.total}{' '}
                  {group.total === 1 ? 'questão' : 'questões'}
                  {group.recurrences > 0
                    ? ` · erro repetido ${group.recurrences}x`
                    : ''}
                </Text>
              </View>
            ))
          )}
        </Card>
        <Card className="md:flex-1">
          <SectionTitle
            title="Conteúdos que ainda precisam ser estudados"
            subtitle="Situação atual, sem filtro de período"
          />
          {toStudy.length === 0 ? (
            <EmptyText>Nenhum conteúdo em aberto.</EmptyText>
          ) : (
            toStudy.map((group) => (
              <View key={group.key} className="gap-0.5">
                <Text className="text-sm text-dev-text">
                  {group.label}
                </Text>
                <Text className="text-xs text-dev-textSecondary">
                  {group.subjectName} · {group.open} de {group.total} em aberto
                </Text>
              </View>
            ))
          )}
        </Card>
      </View>
    </View>
  );
}
