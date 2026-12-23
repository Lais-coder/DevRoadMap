import { Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { TextInput } from '../../../components/AppText';
import { useSearchText } from '../../../components/useSearchText';
import { useTheme } from '../../../theme/ThemeProvider';
import { Chip } from '../../errors/components/ErrorUi';
import { TaskStatusBoard } from '../../tasks/components/TaskStatusBoard';
import type { StudyTask, StudyTaskStatus } from '../../tasks/taskTypes';
import type { Topic } from '../subjectTypes';

interface SubjectKanbanBoardProps {
  tasks: StudyTask[];
  topics: Topic[];
  onOpenTask: (task: StudyTask) => void;
  onAddTask: (status: StudyTaskStatus) => void;
}

export function SubjectKanbanBoard({
  tasks,
  topics,
  onOpenTask,
  onAddTask,
}: SubjectKanbanBoardProps) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  const topicMap = useMemo(
    () => new Map(topics.map((topic) => [topic.id, topic])),
    [topics],
  );

  const normalizedQuery = useSearchText(query).trim().toLowerCase();
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (selectedTopicId && task.topicId !== selectedTopicId) return false;
      if (!normalizedQuery) return true;
      const topicTitle = task.topicId
        ? (topicMap.get(task.topicId)?.title.toLowerCase() ?? '')
        : '';
      return (
        task.title.toLowerCase().includes(normalizedQuery) ||
        (task.description?.toLowerCase().includes(normalizedQuery) ?? false) ||
        topicTitle.includes(normalizedQuery)
      );
    });
  }, [normalizedQuery, selectedTopicId, tasks, topicMap]);

  const topicsWithTasks = useMemo(() => {
    const ids = new Set(
      tasks
        .map((task) => task.topicId)
        .filter((id): id is string => Boolean(id)),
    );
    return topics.filter((topic) => ids.has(topic.id));
  }, [tasks, topics]);

  return (
    <View className="gap-4">
      {/* Barra de busca e filtros estilo Jira */}
      <View className="flex-row flex-wrap items-center gap-2.5">
        <View className="min-w-[200px] max-w-[280px] flex-1 flex-row items-center gap-2 rounded-lg border border-dev-border bg-dev-surface/80 px-3">
          <Search color={colors.textSecondary} size={15} />
          <TextInput
            accessibilityLabel="Pesquisar quadro"
            value={query}
            onChangeText={setQuery}
            placeholder="Pesquisar quadro"
            placeholderTextColor={colors.textSecondary}
            className="min-h-9 flex-1 text-xs text-dev-text"
          />
        </View>

        {topicsWithTasks.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-1.5"
          >
            <Chip
              label="Todos os conteúdos"
              active={selectedTopicId === null}
              onPress={() => setSelectedTopicId(null)}
            />
            {topicsWithTasks.map((topic) => (
              <Chip
                key={topic.id}
                label={topic.title}
                active={selectedTopicId === topic.id}
                onPress={() =>
                  setSelectedTopicId(
                    selectedTopicId === topic.id ? null : topic.id,
                  )
                }
              />
            ))}
          </ScrollView>
        ) : null}
      </View>

      <TaskStatusBoard
        tasks={filteredTasks}
        tag="topic"
        onOpenTask={onOpenTask}
        onAddTask={onAddTask}
      />
    </View>
  );
}
