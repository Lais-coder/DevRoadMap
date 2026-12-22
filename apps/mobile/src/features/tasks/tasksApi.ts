import type { Api } from '../auth/useApi';
import type { NewStudyTask, StudyTask } from './taskTypes';

/** `null` limpa o campo na API; `undefined` nem seria enviado. */
function taskBody(task: NewStudyTask) {
  return {
    title: task.title,
    date: task.date,
    startTime: task.startTime,
    durationMinutes: task.durationMinutes,
    description: task.description ?? null,
    studyLink: task.studyLink ?? null,
    subjectId: task.subjectId ?? null,
    topicId: task.topicId ?? null,
    track: task.track ?? null,
    status: task.status,
  };
}

export function fetchTasks(api: Api) {
  return api<StudyTask[]>('/tasks');
}

export function createTasks(api: Api, tasks: NewStudyTask[]) {
  return api<StudyTask[]>('/tasks/batch', {
    method: 'POST',
    body: { tasks: tasks.map(taskBody) },
  });
}

export function patchTask(api: Api, id: string, task: NewStudyTask) {
  return api<StudyTask>(`/tasks/${id}`, {
    method: 'PATCH',
    body: taskBody(task),
  });
}

export function removeTask(api: Api, id: string) {
  return api<unknown>(`/tasks/${id}`, { method: 'DELETE' });
}
