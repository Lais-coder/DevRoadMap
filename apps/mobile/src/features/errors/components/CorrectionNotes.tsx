import { View } from 'react-native';

import { Text } from '../../../components/AppText';
import type { ErrorQuestion } from '../errorTypes';

export function CorrectionNotes({ errorItem }: { errorItem: ErrorQuestion }) {
  const notes = [
    ['Análise da resposta', errorItem.mistakeNotes],
    ['Resolução correta', errorItem.correctionNotes],
    ['O que aprendi', errorItem.learningNotes],
    ['Estratégia para não repetir', errorItem.preventionNotes],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  if (notes.length === 0) {
    return (
      <Text className="text-sm text-dev-textSecondary">
        Nenhuma anotação de correção ainda.
      </Text>
    );
  }
  return (
    <View className="gap-4">
      {notes.map(([label, text]) => (
        <View key={label} className="gap-1">
          <Text className="text-xs text-dev-textSecondary">
            {label}
          </Text>
          <Text className="text-sm leading-6 text-dev-text">{text}</Text>
        </View>
      ))}
      {errorItem.theoryReviewed ? (
        <Text className="text-xs text-dev-textSecondary">Teoria revisada.</Text>
      ) : null}
    </View>
  );
}
