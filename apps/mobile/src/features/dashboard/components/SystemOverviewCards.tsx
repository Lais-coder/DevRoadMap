import { router } from 'expo-router';
import { BookOpen, CalendarDays, FileText, Layers, RotateCw } from 'lucide-react-native';
import { Platform, Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import { useEssays } from '../../essays/EssaysProvider';
import { useReviews } from '../../reviews/ReviewsProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { useTasks } from '../../tasks/TasksProvider';

export function SystemOverviewCards() {
  const { colors, settings } = useTheme();
  const { tasks, isLoading: tasksLoading } = useTasks();
  const { subjects, topics, isLoading: subjectsLoading } = useSubjects();
  const { reviews, isLoading: reviewsLoading } = useReviews();
  const { essays, isLoading: essaysLoading } = useEssays();

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  const completedTasks = tasks.filter((task) => task.completed).length;
  const completedTopics = topics.filter(
    (topic) => topic.status === 'completed',
  ).length;
  const pendingReviews = reviews.filter(
    (review) => review.status !== 'done',
  ).length;
  const doneReviews = reviews.filter((review) => review.status === 'done').length;
  const resultEssays = essays.filter((essay) => essay.status === 'result').length;

  const cards = [
    {
      key: 'tasks',
      label: 'Atividades',
      value: tasksLoading ? '—' : String(tasks.length),
      subtitle: tasksLoading
        ? 'Carregando...'
        : `${completedTasks} ${completedTasks === 1 ? 'concluída' : 'concluídas'}`,
      icon: CalendarDays,
      route: '/week' as const,
    },
    {
      key: 'subjects',
      label: 'Disciplinas',
      value: subjectsLoading ? '—' : String(subjects.length),
      subtitle: subjectsLoading
        ? 'Carregando...'
        : `${subjects.length === 1 ? 'matéria ativa' : 'matérias ativas'}`,
      icon: BookOpen,
      route: '/subjects' as const,
    },
    {
      key: 'topics',
      label: 'Conteúdos',
      value: subjectsLoading ? '—' : String(topics.length),
      subtitle: subjectsLoading
        ? 'Carregando...'
        : `${completedTopics} ${completedTopics === 1 ? 'concluído' : 'concluídos'}`,
      icon: Layers,
      route: '/subjects' as const,
    },
    {
      key: 'reviews',
      label: 'Revisões',
      value: reviewsLoading ? '—' : String(reviews.length),
      subtitle: reviewsLoading
        ? 'Carregando...'
        : pendingReviews > 0
          ? `${pendingReviews} para revisar`
          : `${doneReviews} ${doneReviews === 1 ? 'revisada' : 'revisadas'}`,
      icon: RotateCw,
      route: '/reviews' as const,
    },
    {
      key: 'essays',
      label: 'Redações',
      value: essaysLoading ? '—' : String(essays.length),
      subtitle: essaysLoading
        ? 'Carregando...'
        : `${resultEssays} com resultado`,
      icon: FileText,
      route: '/essays' as const,
    },
  ];

  return (
    <View className="flex-row flex-wrap gap-3">
      {cards.map(({ key, label, value, subtitle, icon: Icon, route }) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${value}. ${subtitle}`}
          onPress={() => router.push(route)}
          className={`min-w-[145px] flex-1 gap-2 rounded-[20px] border border-dev-border p-4 active:opacity-80 ${surfaceClass} ${blurClass}`}
        >
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-xs font-semibold text-dev-textSecondary">
              {label}
            </Text>
            <View className="h-8 w-8 items-center justify-center rounded-xl bg-dev-secondary">
              <Icon color={colors.primaryLight} size={16} />
            </View>
          </View>
          <Text className="text-2xl font-extrabold text-dev-text">{value}</Text>
          <Text numberOfLines={1} className="text-[11px] text-dev-textSecondary">
            {subtitle}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
