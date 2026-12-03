import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '../../components/ScreenHeader';
import { colors } from '../../theme/colors';

import { ProgressCard } from './components/ProgressCard';
import { TodayTasks } from './components/TodayTasks';
import { WeekOverview } from './components/WeekOverview';

export function DashboardScreen() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader />
        <ProgressCard completedCount={0} totalCount={0} />
        <WeekOverview
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
        <TodayTasks
          selectedDate={selectedDate}
          onPlanPress={() => router.push('/assistant')}
        />
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Abrir assistente"
        onPress={() => router.push('/assistant')}
        style={({ pressed }) => [
          styles.assistantButton,
          pressed && styles.pressed,
        ]}
      >
        <Sparkles color={colors.text} size={22} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 92,
    gap: 24,
  },
  assistantButton: {
    position: 'absolute',
    right: 20,
    bottom: 18,
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});
