import { KanbanBoard } from '../../../components/KanbanBoard';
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
  return (
    <KanbanBoard
      columns={ERROR_STATUSES}
      items={errors}
      getColumn={(item) => item.status}
      getTitle={(item) => item.title}
      renderCard={(item) => (
        <ErrorCard
          errorItem={item}
          showStatus={false}
          onOpen={() => onOpen(item)}
          onCorrect={() => onCorrect(item)}
          onReview={() => onReview(item)}
        />
      )}
      emptyLabel="Nenhuma questão"
      columnWidth={290}
    />
  );
}
