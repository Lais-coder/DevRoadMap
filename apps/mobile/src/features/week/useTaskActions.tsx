import { useState } from 'react';

import { DeleteTaskModal } from '../tasks/components/DeleteTaskModal';
import { openSafeStudyLink } from '../tasks/studyLink';
import { useTasks } from '../tasks/TasksProvider';
import type { NewStudyTask, StudyTask } from '../tasks/taskTypes';
import type { StudyTrack } from '../tracks/trackTypes';
import { StudyTaskDetailModal } from './components/StudyTaskDetailModal';
import { TaskFormModal } from './components/TaskFormModal';

/**
 * Criar, ver, editar, concluir e excluir atividades a partir da Agenda.
 * Renderize `modals` uma vez na tela, fora do ScrollView.
 */
export function useTaskActions({
  selectedDate,
  track,
}: {
  selectedDate: Date;
  /** Foco inicial das novas atividades. */
  track?: StudyTrack;
}) {
  const { tasks, addTasks, updateTask, deleteTask, toggleTask } = useTasks();
  const [formVisible, setFormVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | undefined>();
  const [viewingTaskId, setViewingTaskId] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const viewingTask = tasks.find((task) => task.id === viewingTaskId) ?? null;

  function openCreateForm() {
    setEditingTask(undefined);
    setFormVisible(true);
  }

  function openEditForm(task: StudyTask) {
    setEditingTask(task);
    setFormVisible(true);
  }

  async function handleSave(
    changes: NewStudyTask[],
  ) {
    if (changes.length === 0) {
      throw new Error('Selecione pelo menos um dia da semana.');
    }

    if (editingTask) {
      await updateTask(editingTask.id, changes[0]);
    } else {
      await addTasks(changes);
    }
    setActionError(null);
  }

  async function handleOpenStudyLink(url: string) {
    try {
      await openSafeStudyLink(url);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível abrir o link de estudo.',
      );
    }
  }

  async function handleToggle(task: StudyTask) {
    setActionError(null);
    try {
      await toggleTask(task.id);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar a atividade.',
      );
    }
  }

  async function handleDelete() {
    if (!taskToDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível excluir a atividade.',
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const modals = (
    <>
      {viewingTask && (
        <StudyTaskDetailModal
          task={viewingTask}
          onClose={() => setViewingTaskId(null)}
          onEdit={() => {
            setViewingTaskId(null);
            openEditForm(viewingTask);
          }}
          onDelete={() => {
            setViewingTaskId(null);
            setTaskToDelete(viewingTask);
          }}
          onToggle={() => void handleToggle(viewingTask)}
          onOpenLink={(url) => void handleOpenStudyLink(url)}
        />
      )}

      {formVisible && (
        <TaskFormModal
          key={editingTask?.id ?? 'new-task'}
          visible
          selectedDate={selectedDate}
          task={editingTask}
          // Ao editar pela Agenda, o foco continua podendo ser trocado.
          initialTrack={editingTask ? undefined : track}
          onClose={() => setFormVisible(false)}
          onSave={handleSave}
        />
      )}

      <DeleteTaskModal
        task={taskToDelete}
        isDeleting={isDeleting}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={() => void handleDelete()}
      />
    </>
  );

  return {
    actionError,
    modals,
    openCreateForm,
    openEditForm,
    openTask: (task: StudyTask) => setViewingTaskId(task.id),
    askDelete: setTaskToDelete,
    toggle: handleToggle,
    openLink: handleOpenStudyLink,
  };
}

export type TaskActions = ReturnType<typeof useTaskActions>;
