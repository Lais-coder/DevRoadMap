import { ArrowRight, CalendarPlus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';

interface TodayTasksProps {
  selectedDate: Date;
  onPlanPress: () => void;
}

function getDateLabel(date: Date) {
  const label = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);

  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function TodayTasks({
  selectedDate,
  onPlanPress,
}: TodayTasksProps) {
  const isToday = selectedDate.toDateString() === new Date().toDateString();

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.title}>
            {isToday ? 'Atividades de hoje' : 'Atividades do dia'}
          </Text>
          <Text style={styles.subtitle}>
            {isToday ? 'Seu foco para o dia' : getDateLabel(selectedDate)}
          </Text>
        </View>
        <Text style={styles.count}>0 atividades</Text>
      </View>

      <View style={styles.emptyCard}>
        <View style={styles.emptyIcon}>
          <CalendarPlus color={colors.primaryLight} size={23} />
        </View>
        <Text style={styles.emptyTitle}>Seu dia está livre</Text>
        <Text style={styles.emptyDescription}>
          {`Ainda não há atividades planejadas para ${
            isToday ? 'hoje' : 'este dia'
          }. Planeje uma sessão de estudo e comece a construir sua rotina.`}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Planejar estudo com o assistente"
          onPress={onPlanPress}
          style={({ pressed }) => [
            styles.action,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.actionText}>Planejar com o assistente</Text>
          <ArrowRight color={colors.text} size={16} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 3,
  },
  count: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  emptyCard: {
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 22,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.surfaceSecondary,
    marginBottom: 12,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 250,
  },
  action: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.primary,
    marginTop: 17,
  },
  actionText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
