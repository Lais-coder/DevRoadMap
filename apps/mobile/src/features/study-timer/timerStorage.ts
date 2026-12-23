import AsyncStorage from '@react-native-async-storage/async-storage';

import { STUDY_TRACKS } from '../tracks/trackTypes';
import type { ClockView, StudyTimer } from './studySessionTypes';

/** Cada conta tem o próprio cronômetro no aparelho. */
const getKey = (userId: string) => `@devroadmap/study-timer/v1/${userId}`;

const CLOCK_VIEW_KEY = '@devroadmap/study-clock-view/v1';

function isTimer(value: unknown): value is StudyTimer {
  if (typeof value !== 'object' || value === null) return false;
  const timer = value as Record<string, unknown>;
  return (
    STUDY_TRACKS.some((track) => track.id === timer.track) &&
    Number.isFinite(timer.startedAt) &&
    Number.isFinite(timer.accumulatedMs) &&
    (timer.runningSince === null || Number.isFinite(timer.runningSince))
  );
}

export async function loadTimer(userId: string): Promise<StudyTimer | null> {
  try {
    const raw = await AsyncStorage.getItem(getKey(userId));
    const parsed: unknown = raw === null ? null : JSON.parse(raw);
    return isTimer(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveTimer(userId: string, timer: StudyTimer | null) {
  if (timer) await AsyncStorage.setItem(getKey(userId), JSON.stringify(timer));
  else await AsyncStorage.removeItem(getKey(userId));
}

export async function loadClockView(): Promise<ClockView> {
  try {
    const stored = await AsyncStorage.getItem(CLOCK_VIEW_KEY);
    return stored === 'circle' ? 'circle' : 'digits';
  } catch {
    return 'digits';
  }
}

export async function saveClockView(view: ClockView) {
  await AsyncStorage.setItem(CLOCK_VIEW_KEY, view);
}
