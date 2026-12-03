import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '../../components/ScreenHeader';
import { colors } from '../../theme/colors';

import { ProgressCard } from './components/ProgressCard';
import { TodayTasks } from './components/TodayTasks';
import { WeekOverview } from './components/WeekOverview';

export function DashboardScreen() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  return (
    <SafeAreaView className="flex-1 bg-dev-background" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-6 px-5 pb-[92px] pt-3"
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
        className="absolute bottom-[18px] right-5 h-[54px] w-[54px] items-center justify-center rounded-[20px] border border-dev-primaryLight bg-dev-primary active:opacity-80"
        style={{
          shadowColor: colors.primary,
          shadowOpacity: 0.3,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 5 },
          elevation: 8,
        }}
      >
        <Sparkles color={colors.text} size={22} />
      </Pressable>
    </SafeAreaView>
  );
}
