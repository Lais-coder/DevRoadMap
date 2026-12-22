import { ScrollView, useWindowDimensions, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { ERROR_STATUSES, type ErrorQuestion } from '../errorTypes';
import { ErrorCard } from './ErrorCard';

/**
 * Quadro por status. As questões não são movidas à mão: o status muda com a
 * correção e com o resultado das revisões.
 */
export function ErrorKanbanBoard({
  errors,
  onOpen,
  onCorrect,
  onReview,
}: {
  errors: ErrorQuestion[];
  onOpen: (item: ErrorQuestion) => void;
  onCorrect: (item: ErrorQuestion) => void;
  onReview: (item: ErrorQuestion) => void;
}) {
  const { width } = useWindowDimensions();
  const columnWidth = Math.min(290, width - 56);

  return (
    <ScrollView horizontal contentContainerStyle={{ gap: 14, paddingBottom: 12 }}>
      {ERROR_STATUSES.map((column) => {
        const items = errors.filter((item) => item.status === column.id);
        return (
          <View key={column.id} className="gap-3" style={{ width: columnWidth }}>
            <View className="min-h-[52px] gap-1 px-1">
              <View className="flex-row items-center gap-2">
                <View
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: column.color }}
                />
                <Text className="text-xs text-dev-text">
                  {column.columnLabel}
                </Text>
                <Text className="text-xs text-dev-textSecondary">
                  {items.length}
                </Text>
              </View>
              <Text className="text-xs text-dev-textSecondary">
                {column.description}
              </Text>
            </View>
            {items.map((item) => (
              <ErrorCard
                key={item.id}
                errorItem={item}
                showStatus={false}
                onOpen={() => onOpen(item)}
                onCorrect={() => onCorrect(item)}
                onReview={() => onReview(item)}
              />
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}
