import { Text, View } from 'react-native';

import { useStudiesImport } from '../../import/StudiesImportProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { hasAnyTrack, STUDY_TRACKS } from '../../tracks/trackTypes';
import { useErrors } from '../ErrorsProvider';
import { Card, Chip, EmptyText, SectionTitle, showActionError } from './ErrorUi';

const MAX_ITEMS = 5;

/**
 * Questões sem foco próprio nem disciplina ligada a um foco: não aparecem em
 * nenhum caderno até serem classificadas aqui.
 */
export function UnclassifiedNotice() {
  const { errors, updateError } = useErrors();
  const { subjects, isLoading, loadError } = useSubjects();
  const { isChecking, pending, isDismissed } = useStudiesImport();
  // Sem as disciplinas não dá para saber quais questões já têm foco. Elas
  // podem ainda não ter sido carregadas ou importadas do aparelho.
  const isWaitingImport = isChecking || (pending !== null && !isDismissed);
  if (isLoading || loadError || isWaitingImport) return null;

  const items = errors.filter((item) => !hasAnyTrack(item, subjects));
  if (items.length === 0) return null;

  return (
    <Card>
      <SectionTitle
        title={
          items.length === 1
            ? '1 questão sem foco de estudo'
            : `${items.length} questões sem foco de estudo`
        }
        subtitle="Ainda não aparecem em nenhum caderno de erros. Escolha o foco de cada uma."
      />
      {items.slice(0, MAX_ITEMS).map((item) => (
        <View key={item.id} className="gap-2 border-t border-dev-border pt-3">
          <Text className="text-sm font-semibold text-dev-text">
            Nº {item.number} · {item.title}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {STUDY_TRACKS.map((track) => (
              <Chip
                key={track.id}
                label={track.label}
                color={track.color}
                active={false}
                onPress={() => {
                  updateError(item.id, { ...item, track: track.id }).catch(
                    showActionError,
                  );
                }}
              />
            ))}
          </View>
        </View>
      ))}
      {items.length > MAX_ITEMS ? (
        <EmptyText>
          As outras {items.length - MAX_ITEMS} aparecem conforme você classifica
          estas.
        </EmptyText>
      ) : null}
    </Card>
  );
}
