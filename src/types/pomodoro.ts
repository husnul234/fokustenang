export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export type TaskFilter = 'all' | 'active' | 'completed';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  targetSessions: number;
  completedSessions: number;
  createdAt: number;
}

export interface TimerSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
  soundVolume: number;
}

export interface DailyStats {
  date: string;
  completedFocusSessions: number;
  totalFocusMinutes: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  subtitle: string;
  mode: TimerMode;
}
