import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useAuth } from '../auth/AuthProvider';
import { useApi } from '../auth/useApi';
import { getDateKey } from '../tasks/taskTypes';
import type { StudyTrack } from '../tracks/trackTypes';
import {
  createStudySession,
  fetchStudySessions,
  removeStudySession,
} from './studySessionsApi';
import {
  getElapsedSeconds,
  type ClockView,
  type StudySession,
  type StudyTimer,
} from './studySessionTypes';
import {
  loadClockView,
  loadTimer,
  saveClockView,
  saveTimer,
} from './timerStorage';

interface StudyTimerContextValue {
  sessions: StudySession[];
  isLoading: boolean;
  loadError: string | null;
  reload: () => Promise<void>;
  /** Um cronômetro por vez, entre todos os focos. */
  timer: StudyTimer | null;
  isFinishing: boolean;
  /** Vale para todos os focos e fica salvo no aparelho. */
  clockView: ClockView;
  setClockView: (view: ClockView) => void;
  start: (track: StudyTrack) => void;
  pause: () => void;
  resume: () => void;
  /** Salva o tempo na conta. Se falhar, o cronômetro fica pausado. */
  finish: () => Promise<StudySession>;
  discard: () => void;
  deleteSession: (id: string) => Promise<void>;
}

const StudyTimerContext = createContext<StudyTimerContextValue | null>(null);

function pauseTimer(timer: StudyTimer): StudyTimer {
  if (timer.runningSince === null) return timer;
  return {
    ...timer,
    accumulatedMs:
      timer.accumulatedMs + Math.max(0, Date.now() - timer.runningSince),
    runningSince: null,
  };
}

export function StudyTimerProvider({ children }: React.PropsWithChildren) {
  const api = useApi();
  const { user } = useAuth();
  const userId = user?.id;
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [timer, setTimer] = useState<StudyTimer | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);
  const [clockView, setClockViewState] = useState<ClockView>('digits');
  const timerRef = useRef<StudyTimer | null>(null);
  const isFinishingRef = useRef(false);

  const commitLoaded = useCallback((loaded: StudySession[]) => {
    setSessions(loaded);
    setLoadError(null);
  }, []);

  const commitError = useCallback((error: unknown) => {
    setLoadError(
      error instanceof Error
        ? error.message
        : 'Não foi possível carregar o tempo de estudo.',
    );
  }, []);

  useEffect(() => {
    if (!userId) return;
    let isMounted = true;
    void Promise.all([
      fetchStudySessions(api).then(
        (loaded) => {
          if (isMounted) commitLoaded(loaded);
        },
        (error: unknown) => {
          if (isMounted) commitError(error);
        },
      ),
      loadTimer(userId).then((stored) => {
        if (!isMounted) return;
        timerRef.current = stored;
        setTimer(stored);
      }),
      loadClockView().then((stored) => {
        if (isMounted) setClockViewState(stored);
      }),
    ]).finally(() => {
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, [api, commitError, commitLoaded, userId]);

  const reload = useCallback(async () => {
    setIsLoading(true);
    try {
      commitLoaded(await fetchStudySessions(api));
    } catch (error) {
      commitError(error);
    } finally {
      setIsLoading(false);
    }
  }, [api, commitError, commitLoaded]);

  const setClockView = useCallback((view: ClockView) => {
    setClockViewState(view);
    saveClockView(view).catch(() => undefined);
  }, []);

  const commitTimer = useCallback(
    (next: StudyTimer | null) => {
      timerRef.current = next;
      setTimer(next);
      // Sem armazenamento, o cronômetro ainda funciona enquanto o app abrir.
      if (userId) saveTimer(userId, next).catch(() => undefined);
    },
    [userId],
  );

  const start = useCallback(
    (track: StudyTrack) => {
      if (timerRef.current) return;
      const now = Date.now();
      commitTimer({
        track,
        startedAt: now,
        accumulatedMs: 0,
        runningSince: now,
      });
    },
    [commitTimer],
  );

  const pause = useCallback(() => {
    if (timerRef.current) commitTimer(pauseTimer(timerRef.current));
  }, [commitTimer]);

  const resume = useCallback(() => {
    const current = timerRef.current;
    if (!current || current.runningSince !== null || isFinishingRef.current) {
      return;
    }
    commitTimer({ ...current, runningSince: Date.now() });
  }, [commitTimer]);

  const discard = useCallback(() => {
    if (!isFinishingRef.current) commitTimer(null);
  }, [commitTimer]);

  const finish = useCallback(async () => {
    if (!timerRef.current || isFinishingRef.current) {
      throw new Error('Não há um cronômetro para concluir.');
    }
    const paused = pauseTimer(timerRef.current);
    commitTimer(paused);
    const durationSeconds = getElapsedSeconds(paused, 0);
    if (durationSeconds < 1) {
      throw new Error('Ainda não há tempo para salvar.');
    }
    isFinishingRef.current = true;
    setIsFinishing(true);
    try {
      const startedAt = new Date(paused.startedAt);
      const saved = await createStudySession(api, {
        track: paused.track,
        date: getDateKey(startedAt),
        startedAt: startedAt.toISOString(),
        durationSeconds,
      });
      setSessions((current) => [
        saved,
        ...current.filter((item) => item.id !== saved.id),
      ]);
      commitTimer(null);
      return saved;
    } finally {
      isFinishingRef.current = false;
      setIsFinishing(false);
    }
  }, [api, commitTimer]);

  const deleteSession = useCallback(
    async (id: string) => {
      await removeStudySession(api, id);
      setSessions((current) => current.filter((item) => item.id !== id));
    },
    [api],
  );

  const value = useMemo(
    () => ({
      sessions,
      isLoading,
      loadError,
      reload,
      timer,
      isFinishing,
      clockView,
      setClockView,
      start,
      pause,
      resume,
      finish,
      discard,
      deleteSession,
    }),
    [
      sessions,
      isLoading,
      loadError,
      reload,
      timer,
      isFinishing,
      clockView,
      setClockView,
      start,
      pause,
      resume,
      finish,
      discard,
      deleteSession,
    ],
  );

  return (
    <StudyTimerContext.Provider value={value}>
      {children}
    </StudyTimerContext.Provider>
  );
}

export function useStudyTimer() {
  const context = useContext(StudyTimerContext);
  if (!context) {
    throw new Error(
      'useStudyTimer deve ser usado dentro de StudyTimerProvider.',
    );
  }
  return context;
}
