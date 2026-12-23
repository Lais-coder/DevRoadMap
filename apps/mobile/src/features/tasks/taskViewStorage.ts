import AsyncStorage from '@react-native-async-storage/async-storage';

const TASK_VIEW_KEY = '@devroadmap/task-view/v2';

/** Como as atividades aparecem nas páginas dos focos. */
export type TaskView = 'board' | 'list';

export async function loadTaskView(): Promise<TaskView> {
  try {
    const stored = await AsyncStorage.getItem(TASK_VIEW_KEY);
    return stored === 'board' ? 'board' : 'list';
  } catch {
    return 'list';
  }
}

export async function saveTaskView(view: TaskView) {
  await AsyncStorage.setItem(TASK_VIEW_KEY, view);
}
