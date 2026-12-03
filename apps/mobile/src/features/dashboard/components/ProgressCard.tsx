import { TrendingUp } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';

interface ProgressCardProps {
  completedCount: number;
  totalCount: number;
}

export function ProgressCard({
  completedCount,
  totalCount,
}: ProgressCardProps) {
  const percentage =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>SEU RITMO DE APRENDIZAGEM</Text>
          <Text style={styles.title}>Progresso geral</Text>
        </View>
        <View style={styles.iconContainer}>
          <TrendingUp color={colors.primaryLight} size={19} />
        </View>
      </View>

      <View style={styles.progressSummary}>
        <Text style={styles.percentage}>
          {percentage}
          <Text style={styles.percentSign}>%</Text>
        </Text>
        <Text style={styles.summary}>
          {totalCount === 0
            ? 'Seu próximo passo começa com um plano.'
            : `${completedCount} de ${totalCount} atividades concluídas`}
        </Text>
      </View>

      <View
        accessibilityLabel={`Progresso geral: ${percentage}%`}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: percentage }}
        style={styles.progressTrack}
      >
        <View
          style={[styles.progressFill, { width: `${percentage}%` }]}
        />
      </View>

      <View style={styles.footer}>
        <View style={styles.metric}>
          <View style={[styles.metricDot, styles.completedDot]} />
          <Text style={styles.metricText}>
            {completedCount} concluídas
          </Text>
        </View>
        <View style={styles.metric}>
          <View style={[styles.metricDot, styles.plannedDot]} />
          <Text style={styles.metricText}>{totalCount} planejadas</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    color: colors.primaryLight,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  iconContainer: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.surfaceSecondary,
  },
  progressSummary: {
    marginTop: 18,
    marginBottom: 14,
  },
  percentage: {
    color: colors.text,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  percentSign: {
    color: colors.primaryLight,
    fontSize: 22,
    fontWeight: '700',
  },
  summary: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.surfaceSecondary,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 15,
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  metricDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  completedDot: {
    backgroundColor: colors.success,
  },
  plannedDot: {
    backgroundColor: colors.blue,
  },
  metricText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
});
