import { DailyStats, Task, TimerSettings } from '../types/pomodoro';

const TASKS_KEY = 'tenangfokus_tasks_v1';
const ACTIVE_TASK_KEY = 'tenangfokus_active_task_v1';
const SETTINGS_KEY = 'tenangfokus_settings_v1';
const STATS_KEY = 'tenangfokus_stats_v1';

export const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
  soundVolume: 0.6,
};

export function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(TASKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Task =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.completed === 'boolean' &&
        typeof item.targetSessions === 'number' &&
        typeof item.completedSessions === 'number'
    );
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // Abaikan kegagalan kuota penyimpanan lokal
  }
}

export function loadActiveTaskId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_TASK_KEY);
  } catch {
    return null;
  }
}

export function saveActiveTaskId(taskId: string | null): void {
  try {
    if (taskId) {
      window.localStorage.setItem(ACTIVE_TASK_KEY, taskId);
    } else {
      window.localStorage.removeItem(ACTIVE_TASK_KEY);
    }
  } catch {
    // Abaikan kegagalan penyimpanan lokal
  }
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function loadSettings(): TimerSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_SETTINGS;

    return {
      focusMinutes: clampInt(parsed.focusMinutes, 1, 90, DEFAULT_SETTINGS.focusMinutes),
      shortBreakMinutes: clampInt(parsed.shortBreakMinutes, 1, 60, DEFAULT_SETTINGS.shortBreakMinutes),
      longBreakMinutes: clampInt(parsed.longBreakMinutes, 1, 60, DEFAULT_SETTINGS.longBreakMinutes),
      longBreakInterval: clampInt(parsed.longBreakInterval, 2, 8, DEFAULT_SETTINGS.longBreakInterval),
      autoStartBreaks:
        typeof parsed.autoStartBreaks === 'boolean'
          ? parsed.autoStartBreaks
          : DEFAULT_SETTINGS.autoStartBreaks,
      autoStartFocus:
        typeof parsed.autoStartFocus === 'boolean'
          ? parsed.autoStartFocus
          : DEFAULT_SETTINGS.autoStartFocus,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      soundVolume:
        typeof parsed.soundVolume === 'number' && !Number.isNaN(parsed.soundVolume)
          ? Math.min(1, Math.max(0, parsed.soundVolume))
          : DEFAULT_SETTINGS.soundVolume,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: TimerSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Abaikan kegagalan penyimpanan lokal
  }
}

export function loadDailyStats(): DailyStats {
  const today = getTodayKey();
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) {
      return { date: today, completedFocusSessions: 0, totalFocusMinutes: 0 };
    }
    const parsed = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      parsed.date === today &&
      typeof parsed.completedFocusSessions === 'number' &&
      typeof parsed.totalFocusMinutes === 'number'
    ) {
      return parsed;
    }
  } catch {
    // Reset jika data korup
  }
  return { date: today, completedFocusSessions: 0, totalFocusMinutes: 0 };
}

export function saveDailyStats(stats: DailyStats): void {
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Abaikan kegagalan penyimpanan lokal
  }
}
