import { useState } from 'react';
import { View } from 'react-native';

import { Text } from '../../components/AppText';
import { useAuth } from '../auth/AuthProvider';
import {
  ActionButton,
  Card,
  FormError,
  SectionTitle,
} from '../errors/components/ErrorUi';
import { useStudiesImport } from './StudiesImportProvider';

function count(total: number, singular: string, plural: string) {
  return total > 0 ? `${total} ${total === 1 ? singular : plural}` : '';
}

/**
 * Convite para levar os dados do aparelho para a conta. Em Configurações
 * (`canDismiss={false}`) continua disponível mesmo depois de dispensado.
 */
export function StudiesImportCard({
  canDismiss = true,
}: {
  canDismiss?: boolean;
}) {
  const { user } = useAuth();
  const { pending, isDismissed, importToAccount, dismiss } = useStudiesImport();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!pending || (canDismiss && isDismissed)) return null;

  const summary = [
    count(pending.subjects.length, 'disciplina', 'disciplinas'),
    count(pending.topics.length, 'conteúdo', 'conteúdos'),
    count(pending.tasks.length, 'atividade', 'atividades'),
    count(pending.questions.length, 'questão', 'questões'),
    count(pending.essays.length, 'redação', 'redações'),
    count(pending.goals.length, 'meta', 'metas'),
  ]
    .filter(Boolean)
    .join(', ');

  async function run(action: () => Promise<void>) {
    setIsBusy(true);
    setError(null);
    try {
      await action();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : 'Não foi possível importar. Tente novamente.',
      );
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <Card>
      <SectionTitle
        title="Há estudos salvos só neste aparelho"
        subtitle={summary}
      />
      <Text className="text-sm text-dev-textSecondary">
        Agora seus estudos ficam na sua conta. Se estes dados são seus, leve-os
        para {user?.email}.
      </Text>
      <FormError message={error} />
      <View className="flex-row flex-wrap gap-2">
        <ActionButton
          label={isBusy ? 'Aguarde...' : 'Levar para minha conta'}
          disabled={isBusy}
          onPress={() => void run(importToAccount)}
        />
        {canDismiss ? (
          <ActionButton
            label="Não são meus"
            variant="secondary"
            disabled={isBusy}
            onPress={() => void run(dismiss)}
          />
        ) : null}
      </View>
    </Card>
  );
}
