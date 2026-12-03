import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';

function getWeekDays(today: Date) {
  const weekday = today.getDay();
  const daysSinceMonday = (weekday + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - daysSinceMonday);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    return {
      date,
      isToday: date.toDateString() === today.toDateString(),
      label: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
        .format(date)
        .replace('.', '')
        .toUpperCase(),
    };
  });
}

export function WeekOverview() {
  const days = getWeekDays(new Date());

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.title}>Sua semana</Text>
          <Text style={styles.subtitle}>Um passo de cada vez</Text>
        </View>
        <View style={styles.weekBadge}>
          <Text style={styles.weekBadgeText}>7 dias</Text>
        </View>
      </View>

      <View style={styles.daysRow}>
        {days.map(({ date, isToday, label }) => (
          <View
            key={date.toISOString()}
            style={[styles.day, isToday && styles.today]}
          >
            <Text style={[styles.dayLabel, isToday && styles.todayText]}>
              {label}
            </Text>
            <Text style={[styles.dayNumber, isToday && styles.todayText]}>
              {date.getDate()}
            </Text>
            <View style={[styles.dayIndicator, isToday && styles.todayIndicator]} />
          </View>
        ))}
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
  weekBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  weekBadgeText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  day: {
    flex: 1,
    minWidth: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  today: {
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderColor: colors.primary,
  },
  dayLabel: {
    color: colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
  },
  dayNumber: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 5,
  },
  todayText: {
    color: colors.primaryLight,
  },
  dayIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 7,
    backgroundColor: 'transparent',
  },
  todayIndicator: {
    backgroundColor: colors.primaryLight,
  },
});
