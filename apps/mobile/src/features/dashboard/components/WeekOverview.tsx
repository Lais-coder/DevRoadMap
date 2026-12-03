import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';

interface WeekOverviewProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

function getWeekStart(date: Date) {
  const weekday = date.getDay();
  const daysSinceMonday = (weekday + 6) % 7;
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(date.getDate() - daysSinceMonday);
  return monday;
}

function getWeekDays(selectedDate: Date) {
  const monday = getWeekStart(selectedDate);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    return {
      date,
      isSelected: date.toDateString() === selectedDate.toDateString(),
      label: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
        .format(date)
        .replace('.', '')
        .toUpperCase(),
    };
  });
}

function getWeekRangeLabel(selectedDate: Date) {
  const start = getWeekStart(selectedDate);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const formatDate = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
  });

  return `${formatDate.format(start)} – ${formatDate.format(end)}`;
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export function WeekOverview({
  selectedDate,
  onSelectDate,
}: WeekOverviewProps) {
  const days = getWeekDays(selectedDate);

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.heading}>
          <Text style={styles.title}>Sua semana</Text>
          <Text style={styles.subtitle}>
            {getWeekRangeLabel(selectedDate)}
          </Text>
        </View>
        <View style={styles.weekControls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Semana anterior"
            onPress={() => onSelectDate(addDays(selectedDate, -7))}
            style={({ pressed }) => [
              styles.weekButton,
              pressed && styles.pressed,
            ]}
          >
            <ChevronLeft color={colors.textSecondary} size={19} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próxima semana"
            onPress={() => onSelectDate(addDays(selectedDate, 7))}
            style={({ pressed }) => [
              styles.weekButton,
              pressed && styles.pressed,
            ]}
          >
            <ChevronRight color={colors.textSecondary} size={19} />
          </Pressable>
        </View>
      </View>

      <View style={styles.daysRow}>
        {days.map(({ date, isSelected, label }) => (
          <Pressable
            key={date.toISOString()}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${date.getDate()} ${new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(date)}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelectDate(date)}
            style={({ pressed }) => [
              styles.day,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.dayLabel}>{label}</Text>
            <View style={[styles.dayCircle, isSelected && styles.selectedDay]}>
              <Text
                style={[
                  styles.dayNumber,
                  isSelected && styles.selectedDayText,
                ]}
              >
                {date.getDate()}
              </Text>
            </View>
          </Pressable>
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
  heading: {
    gap: 3,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  weekControls: {
    flexDirection: 'row',
    gap: 8,
  },
  weekButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  day: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 4,
  },
  dayLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  dayCircle: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selectedDay: {
    borderColor: colors.primaryLight,
    backgroundColor: 'rgba(167, 139, 250, 0.16)',
  },
  dayNumber: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  selectedDayText: {
    color: colors.primaryLight,
  },
  pressed: {
    opacity: 0.75,
  },
});
