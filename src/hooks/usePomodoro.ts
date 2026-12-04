import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DailyStats,
  Task,
  TimerMode,
  TimerSettings,
  ToastMessage,
} from '../types/pomodoro';
import { playGentleChime, sendBrowserNotification } from '../utils/sound';
import {
  DEFAULT_SETTINGS,
  getTodayKey,
  loadActiveTaskId,
  loadDailyStats,
  loadSettings,
  loadTasks,
  saveActiveTaskId,
  saveDailyStats,
  saveSettings,
  saveTasks,
} from '../utils/storage';

export const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Fokus',
  shortBreak: 'Istirahat Pendek',
  longBreak: 'Istirahat Panjang',
};

function getModeDurationMs(mode: TimerMode, settings: TimerSettings): number {
  switch (mode) {
    case 'focus':
      return settings.focusMinutes * 60 * 1000;
    case 'shortBreak':
      return settings.shortBreakMinutes * 60 * 1000;
    case 'longBreak':
      return settings.longBreakMinutes * 60 * 1000;
  }
}

export function formatTimeMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function usePomodoro() {
  const [settings, setSettings] = useState<TimerSettings>(() => loadSettings());
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => {
    const savedId = loadActiveTaskId();
    const initialTasks = loadTasks();
    if (savedId && initialTasks.some((t) => t.id === savedId)) {
      return savedId;
    }
    return null;
  });
  const [dailyStats, setDailyStats] = useState<DailyStats>(() => loadDailyStats());

  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    getModeDurationMs('focus', loadSettings())
  );
  const [sessionsCompletedInCycle, setSessionsCompletedInCycle] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const endTimeRef = useRef<number | null>(null);
  const completingRef = useRef(false);

  // Persist tasks, activeTaskId, settings, and dailyStats
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveActiveTaskId(activeTaskId);
  }, [activeTaskId]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveDailyStats(dailyStats);
  }, [dailyStats]);

  // Sinkronisasi judul tab browser
  useEffect(() => {
    const formatted = formatTimeMs(remainingMs);
    const label = MODE_LABELS[mode];
    if (isRunning) {
      document.title = `${formatted} · ${label} — TenangFokus`;
    } else {
      document.title = `TenangFokus — ${label} (${formatted})`;
    }
  }, [remainingMs, mode, isRunning]);

  const showToast = useCallback((title: string, subtitle: string, toastMode: TimerMode) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToast({ id, title, subtitle, mode: toastMode });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const transitionPhase = useCallback(
    (completedNaturally: boolean) => {
      if (completedNaturally && settings.soundEnabled) {
        playGentleChime(settings.soundVolume);
      }

      if (mode === 'focus') {
        let nextSessionsInCycle = sessionsCompletedInCycle;

        if (completedNaturally) {
          nextSessionsInCycle = sessionsCompletedInCycle + 1;

          // Catat progres tugas aktif
          if (activeTaskId) {
            setTasks((prev) =>
              prev.map((task) =>
                task.id === activeTaskId
                  ? { ...task, completedSessions: task.completedSessions + 1 }
                  : task
              )
            );
          }

          // Catat statistik harian (pastikan tanggal masih hari ini)
          const today = getTodayKey();
          setDailyStats((prev) => {
            if (prev.date !== today) {
              return {
                date: today,
                completedFocusSessions: 1,
                totalFocusMinutes: settings.focusMinutes,
              };
            }
            return {
              date: today,
              completedFocusSessions: prev.completedFocusSessions + 1,
              totalFocusMinutes: prev.totalFocusMinutes + settings.focusMinutes,
            };
          });
        }

        const shouldTakeLongBreak =
          completedNaturally && nextSessionsInCycle >= settings.longBreakInterval;
        const nextMode: TimerMode = shouldTakeLongBreak ? 'longBreak' : 'shortBreak';
        const nextDuration = getModeDurationMs(nextMode, settings);

        if (completedNaturally) {
          setSessionsCompletedInCycle(nextSessionsInCycle);
          const breakText =
            nextMode === 'longBreak'
              ? 'Waktunya istirahat panjang sejenak.'
              : 'Waktunya istirahat pendek.';
          showToast('Sesi fokus selesai', breakText, nextMode);
          sendBrowserNotification('Sesi fokus selesai', breakText);
        }

        setMode(nextMode);
        setRemainingMs(nextDuration);

        if (completedNaturally && settings.autoStartBreaks) {
          endTimeRef.current = Date.now() + nextDuration;
          setIsRunning(true);
        } else {
          endTimeRef.current = null;
          setIsRunning(false);
        }
      } else {
        // Selesai istirahat (pendek atau panjang) -> kembali ke Fokus
        if (mode === 'longBreak') {
          setSessionsCompletedInCycle(0);
        }

        const nextMode: TimerMode = 'focus';
        const nextDuration = getModeDurationMs(nextMode, settings);

        if (completedNaturally) {
          showToast(
            'Istirahat selesai',
            'Siap kembali melanjutkan sesi fokus berikutnya.',
            'focus'
          );
          sendBrowserNotification(
            'Istirahat selesai',
            'Siap kembali melanjutkan sesi fokus berikutnya.'
          );
        }

        setMode(nextMode);
        setRemainingMs(nextDuration);

        if (completedNaturally && settings.autoStartFocus) {
          endTimeRef.current = Date.now() + nextDuration;
          setIsRunning(true);
        } else {
          endTimeRef.current = null;
          setIsRunning(false);
        }
      }
    },
    [activeTaskId, mode, sessionsCompletedInCycle, settings, showToast]
  );

  const transitionPhaseRef = useRef(transitionPhase);
  useEffect(() => {
    transitionPhaseRef.current = transitionPhase;
  }, [transitionPhase]);

  // Interval berbasis timestamp nyata agar akurat walau tab di latar belakang
  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      if (endTimeRef.current === null || completingRef.current) return;
      const diff = endTimeRef.current - Date.now();
      if (diff <= 0) {
        completingRef.current = true;
        setRemainingMs(0);
        endTimeRef.current = null;
        transitionPhaseRef.current(true);
        window.setTimeout(() => {
          completingRef.current = false;
        }, 50);
      } else {
        setRemainingMs(diff);
      }
    };

    tick();
    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const startOrPause = useCallback(() => {
    if (isRunning) {
      if (endTimeRef.current !== null) {
        setRemainingMs(Math.max(0, endTimeRef.current - Date.now()));
      }
      endTimeRef.current = null;
      setIsRunning(false);
    } else {
      const baseMs = remainingMs > 0 ? remainingMs : getModeDurationMs(mode, settings);
      endTimeRef.current = Date.now() + baseMs;
      setRemainingMs(baseMs);
      setIsRunning(true);
    }
  }, [isRunning, mode, remainingMs, settings]);

  const resetTimer = useCallback(() => {
    endTimeRef.current = null;
    setIsRunning(false);
    setRemainingMs(getModeDurationMs(mode, settings));
  }, [mode, settings]);

  const skipPhase = useCallback(() => {
    endTimeRef.current = null;
    setIsRunning(false);
    transitionPhase(false);
  }, [transitionPhase]);

  const selectMode = useCallback(
    (nextMode: TimerMode) => {
      if (nextMode === mode) return;
      endTimeRef.current = null;
      setIsRunning(false);
      setMode(nextMode);
      setRemainingMs(getModeDurationMs(nextMode, settings));
    },
    [mode, settings]
  );

  const updateSettings = useCallback(
    (nextSettings: TimerSettings) => {
      setSettings(nextSettings);
      if (!isRunning) {
        setRemainingMs(getModeDurationMs(mode, nextSettings));
      }
    },
    [isRunning, mode]
  );

  const resetSettingsToDefault = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    if (!isRunning) {
      setRemainingMs(getModeDurationMs(mode, DEFAULT_SETTINGS));
    }
  }, [isRunning, mode]);

  // Task CRUD
  const addTask = useCallback(
    (title: string, targetSessions: number) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const newTask: Task = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: trimmed,
        completed: false,
        targetSessions: Math.min(20, Math.max(1, targetSessions)),
        completedSessions: 0,
        createdAt: Date.now(),
      };
      setTasks((prev) => [newTask, ...prev]);
      if (!activeTaskId) {
        setActiveTaskId(newTask.id);
      }
    },
    [activeTaskId]
  );

  const toggleTaskCompleted = useCallback(
    (taskId: string) => {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task;
          const nextCompleted = !task.completed;
          return { ...task, completed: nextCompleted };
        })
      );
    },
    []
  );

  const updateTask = useCallback((taskId: string, title: string, targetSessions: number) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: trimmed,
              targetSessions: Math.min(20, Math.max(1, targetSessions)),
            }
          : task
      )
    );
  }, []);

  const deleteTask = useCallback(
    (taskId: string) => {
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
      if (activeTaskId === taskId) {
        setActiveTaskId(null);
      }
    },
    [activeTaskId]
  );

  const clearCompletedTasks = useCallback(() => {
    setTasks((prev) => {
      const remaining = prev.filter((t) => !t.completed);
      if (activeTaskId && !remaining.some((t) => t.id === activeTaskId)) {
        setActiveTaskId(null);
      }
      return remaining;
    });
  }, [activeTaskId]);

  const selectActiveTask = useCallback((taskId: string | null) => {
    setActiveTaskId((prev) => (prev === taskId ? null : taskId));
  }, []);

  const totalDurationMs = getModeDurationMs(mode, settings);
  const progressRatio =
    totalDurationMs > 0 ? Math.min(1, Math.max(0, 1 - remainingMs / totalDurationMs)) : 0;

  const activeTask = tasks.find((t) => t.id === activeTaskId) ?? null;

  return {
    mode,
    isRunning,
    remainingMs,
    totalDurationMs,
    progressRatio,
    sessionsCompletedInCycle,
    settings,
    tasks,
    activeTask,
    activeTaskId,
    dailyStats,
    toast,
    dismissToast,
    startOrPause,
    resetTimer,
    skipPhase,
    selectMode,
    updateSettings,
    resetSettingsToDefault,
    addTask,
    toggleTaskCompleted,
    updateTask,
    deleteTask,
    clearCompletedTasks,
    selectActiveTask,
  };
}
