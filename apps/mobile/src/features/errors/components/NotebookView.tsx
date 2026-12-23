import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useSearchText } from '../../../components/useSearchText';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import {
  ERROR_STATUSES,
  type ErrorQuestion,
  type ErrorStatus,
} from '../errorTypes';
import { ErrorCard } from './ErrorCard';
import { ErrorKanbanBoard } from './ErrorKanbanBoard';
import { ActionButton, Card, Chip, TextField } from './ErrorUi';
import type { useQuestionModals } from './QuestionModals';

/** Caderno de erros de um foco de estudo, em lista ou em quadro. */
export function NotebookView({
  errors,
  trackLabel,
  questionModals,
}: {
  errors: ErrorQuestion[];
  trackLabel: string;
  questionModals: ReturnType<typeof useQuestionModals>;
}) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const { actions, openCreate } = questionModals;
  const [isBoard, setIsBoard] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ErrorStatus | null>(null);
  const [query, setQuery] = useState('');
  const searchText = useSearchText(query);

  const createButton = (
    <ActionButton
      label="Registrar questão"
      icon={<Plus color={colors.onPrimary} size={16} />}
      onPress={openCreate}
    />
  );

  if (errors.length === 0) {
    return (
      <Card className="items-center !p-8">
        <Text className="text-center text-base text-dev-text">
          Seu caderno de erros de {trackLabel} está vazio
        </Text>
        <Text className="max-w-[480px] text-center text-sm text-dev-textSecondary">
          Depois de corrigir uma lista, simulado ou prova, registre as questões
          que errou, acertou no chute ou respondeu com insegurança.
        </Text>
        {createButton}
      </Card>
    );
  }

  const normalizedQuery = searchText.trim().toLocaleLowerCase('pt-BR');
  const listed = errors.filter((item) => {
    if (statusFilter && item.status !== statusFilter) return false;
    if (!normalizedQuery) return true;
    return [
      String(item.number),
      item.title,
      item.source,
      item.contentLabel,
      subjects.find((subject) => subject.id === item.subjectId)?.name,
      topics.find((topic) => topic.id === item.topicId)?.title,
    ].some((text) => text?.toLocaleLowerCase('pt-BR').includes(normalizedQuery));
  });

  return (
    <View className="gap-4">
      <View className="flex-row flex-wrap items-center justify-between gap-3">
        <View className="flex-row gap-2">
          <Chip
            label="Lista"
            active={!isBoard}
            onPress={() => setIsBoard(false)}
          />
          <Chip
            label="Quadro"
            active={isBoard}
            onPress={() => setIsBoard(true)}
          />
        </View>
        {createButton}
      </View>
      {isBoard ? (
        <ErrorKanbanBoard errors={errors} {...actions} />
      ) : (
        <>
          <TextField
            label="Buscar questão"
            value={query}
            onChangeText={setQuery}
            placeholder="Número, questão, disciplina, conteúdo ou prova"
          />
          <View className="flex-row flex-wrap gap-2">
            <Chip
              label={`Todas (${errors.length})`}
              active={statusFilter === null}
              onPress={() => setStatusFilter(null)}
            />
            {ERROR_STATUSES.map((status) => (
              <Chip
                key={status.id}
                label={`${status.label} (${errors.filter((item) => item.status === status.id).length})`}
                color={status.color}
                active={statusFilter === status.id}
                onPress={() => setStatusFilter(status.id)}
              />
            ))}
          </View>
          {listed.length === 0 ? (
            <Card>
              <Text className="text-center text-sm text-dev-textSecondary">
                Nenhuma questão encontrada com esses filtros.
              </Text>
            </Card>
          ) : (
            listed.map((item) => (
              <ErrorCard
                key={item.id}
                errorItem={item}
                onOpen={() => actions.onOpen(item)}
                onCorrect={() => actions.onCorrect(item)}
                onReview={() => actions.onReview(item)}
              />
            ))
          )}
        </>
      )}
    </View>
  );
}
