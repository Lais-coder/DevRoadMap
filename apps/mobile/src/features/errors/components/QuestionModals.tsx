import { useState } from 'react';

import { ReviewSessionModal } from '../../reviews/components/ReviewSessionModal';
import { ConfirmActionModal } from '../../subjects/components/ConfirmActionModal';
import type { StudyTrack } from '../../tracks/trackTypes';
import { getNextReview } from '../errorSchedule';
import { useErrors } from '../ErrorsProvider';
import type { ErrorQuestion } from '../errorTypes';
import { ErrorCorrectionModal } from './ErrorCorrectionModal';
import { ErrorDetailModal } from './ErrorDetailModal';
import { ErrorFormModal } from './ErrorFormModal';
import { showActionError } from './ErrorUi';

/** Um modal por vez; `id` aponta para a questão aberta. */
type ActiveModal =
  | { type: 'create' }
  | { type: 'edit' | 'detail' | 'correct' | 'review' | 'delete'; id: string };

/**
 * Modais das questões, iguais em todas as telas que as mostram. Renderize
 * `modals` na tela e passe as ações para os cartões.
 */
export function useQuestionModals(initialTrack?: StudyTrack) {
  const { errors, addError, updateError, deleteError } = useErrors();
  const [modal, setModal] = useState<ActiveModal | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const selected =
    modal && modal.type !== 'create'
      ? errors.find((item) => item.id === modal.id)
      : undefined;
  const selectedReview = selected ? getNextReview(selected) : undefined;
  const close = () => setModal(null);

  const actions = {
    onOpen: (item: ErrorQuestion) => setModal({ type: 'detail', id: item.id }),
    onCorrect: (item: ErrorQuestion) =>
      setModal({ type: 'correct', id: item.id }),
    onReview: (item: ErrorQuestion) =>
      setModal({ type: 'review', id: item.id }),
  };

  async function handleDelete(item: ErrorQuestion) {
    setIsDeleting(true);
    try {
      await deleteError(item.id);
      close();
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  const modals = (
    <>
      {modal?.type === 'create' ? (
        <ErrorFormModal
          initialTrack={initialTrack}
          onClose={close}
          onSave={async (data) => {
            await addError(data);
          }}
        />
      ) : null}
      {selected && modal?.type === 'edit' ? (
        <ErrorFormModal
          errorItem={selected}
          onClose={close}
          onSave={(data) => updateError(selected.id, data)}
        />
      ) : null}
      {selected && modal?.type === 'detail' ? (
        <ErrorDetailModal
          errorItem={selected}
          onClose={close}
          onEdit={() => setModal({ type: 'edit', id: selected.id })}
          onDelete={() => setModal({ type: 'delete', id: selected.id })}
          onCorrect={() => actions.onCorrect(selected)}
          onReview={() => actions.onReview(selected)}
        />
      ) : null}
      {selected && modal?.type === 'correct' ? (
        <ErrorCorrectionModal errorItem={selected} onClose={close} />
      ) : null}
      {selected && selectedReview && modal?.type === 'review' ? (
        <ReviewSessionModal
          key={selectedReview.id}
          errorItem={selected}
          review={selectedReview}
          onClose={close}
        />
      ) : null}
      <ConfirmActionModal
        visible={modal?.type === 'delete' && selected !== undefined}
        title="Excluir questão?"
        message={
          selected
            ? `A questão nº ${selected.number}, "${selected.title}", será excluída com a correção e o histórico de revisões.`
            : ''
        }
        isLoading={isDeleting}
        onCancel={close}
        onConfirm={() => {
          if (selected) void handleDelete(selected);
        }}
      />
    </>
  );

  return { actions, modals, openCreate: () => setModal({ type: 'create' }) };
}
