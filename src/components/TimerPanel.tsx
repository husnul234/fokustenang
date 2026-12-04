import { Pause, Play, RotateCcw, SkipForward, X } from 'lucide-react';
import { formatTimeMs, MODE_LABELS } from '../hooks/usePomodoro';
import { Task, TimerMode } from '../types/pomodoro';

interface TimerPanelProps {
  mode: TimerMode;
  isRunning: boolean;
  remainingMs: number;
  progressRatio: number;
  sessionsCompletedInCycle: number;
  longBreakInterval: number;
  activeTask: Task | null;
  onSelectMode: (mode: TimerMode) => void;
  onStartOrPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  onClearActiveTask: () => void;
}

const MODE_ACCENTS: Record<
  TimerMode,
  {
    ringStrokeClass: string;
    buttonBg: string;
    buttonHover: string;
    focusOutline: string;
    subtleText: string;
  }
> = {
  focus: {
    ringStrokeClass: 'stroke-[#4A7C59] dark:stroke-[#6BA67D]',
    buttonBg: 'bg-[#4A7C59]',
    buttonHover: 'hover:bg-[#3E6A4B] dark:hover:bg-[#578E67]',
    focusOutline: 'focus-visible:outline-[#4A7C59]',
    subtleText: 'text-[#3E6A4B] dark:text-[#7EB58D]',
  },
  shortBreak: {
    ringStrokeClass: 'stroke-[#4B6B88] dark:stroke-[#6D93B5]',
    buttonBg: 'bg-[#4B6B88]',
    buttonHover: 'hover:bg-[#3F5B74] dark:hover:bg-[#597B9B]',
    focusOutline: 'focus-visible:outline-[#4B6B88]',
    subtleText: 'text-[#3F5B74] dark:text-[#86A9C9]',
  },
  longBreak: {
    ringStrokeClass: 'stroke-[#6C6282] dark:stroke-[#968AB0]',
    buttonBg: 'bg-[#6C6282]',
    buttonHover: 'hover:bg-[#5B526F] dark:hover:bg-[#7B7093]',
    focusOutline: 'focus-visible:outline-[#6C6282]',
    subtleText: 'text-[#5B526F] dark:text-[#ABA0C4]',
  },
};

const MODES: TimerMode[] = ['focus', 'shortBreak', 'longBreak'];

export function TimerPanel({
  mode,
  isRunning,
  remainingMs,
  progressRatio,
  sessionsCompletedInCycle,
  longBreakInterval,
  activeTask,
  onSelectMode,
  onStartOrPause,
  onReset,
  onSkip,
  onClearActiveTask,
}: TimerPanelProps) {
  const accent = MODE_ACCENTS[mode];
  const radius = 118;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  const currentCycleNumber =
    mode === 'longBreak'
      ? longBreakInterval
      : Math.min(longBreakInterval, sessionsCompletedInCycle + 1);

  return (
    <section
      aria-label="Pengatur waktu Pomodoro"
      className="bg-white dark:bg-[#181C19] border border-[#E5E4DF] dark:border-[#272D28] rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-between transition-colors duration-300"
    >
      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Pilih mode timer"
        className="w-full max-w-md grid grid-cols-3 gap-1 p-1 bg-[#F4F4F0] dark:bg-[#121513] rounded-xl"
      >
        {MODES.map((m) => {
          const isSelected = mode === m;
          return (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectMode(m)}
              className={`min-h-[40px] px-2.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap truncate ${
                isSelected
                  ? 'bg-white dark:bg-[#232824] text-[#1F2421] dark:text-[#ECEFEA] shadow-xs'
                  : 'text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA]'
              } ${accent.focusOutline} focus-visible:outline-2 focus-visible:outline-offset-1`}
            >
              {MODE_LABELS[m]}
            </button>
          );
        })}
      </div>

      {/* SVG Progress Ring & Tabular Clock */}
      <div className="relative my-7 sm:my-8 flex items-center justify-center">
        <svg
          className="w-[248px] h-[248px] sm:w-[272px] sm:h-[272px] -rotate-90"
          viewBox="0 0 264 264"
          aria-hidden="true"
        >
          <circle
            cx="132"
            cy="132"
            r={radius}
            fill="none"
            strokeWidth="6"
            className="stroke-[#ECECE7] dark:stroke-[#262C27] transition-colors duration-300"
          />
          <circle
            cx="132"
            cy="132"
            r={radius}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={`${accent.ringStrokeClass} transition-[stroke-dashoffset,stroke] duration-300 ease-out`}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
          <time
            aria-live="off"
            className="font-mono tabular-nums text-5xl sm:text-[3.5rem] font-semibold tracking-tight text-[#1F2421] dark:text-[#ECEFEA] leading-none"
          >
            {formatTimeMs(remainingMs)}
          </time>
          <span className={`mt-2.5 text-sm font-medium ${accent.subtleText}`}>
            {MODE_LABELS[mode]}
          </span>
        </div>
      </div>

      {/* Active Task Context */}
      <div className="w-full max-w-sm mb-6 text-center min-h-[44px] flex items-center justify-center">
        {activeTask ? (
          <div className="inline-flex items-center gap-2 text-sm text-[#646B66] dark:text-[#98A09A] max-w-full">
            <span className="shrink-0">Fokus pada:</span>
            <span className="font-medium text-[#1F2421] dark:text-[#ECEFEA] truncate max-w-[180px] sm:max-w-[210px]">
              {activeTask.title}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-xs text-[#646B66] dark:text-[#98A09A] shrink-0">
              {activeTask.completedSessions}/{activeTask.targetSessions}
            </span>
            <button
              type="button"
              onClick={onClearActiveTask}
              aria-label="Lepas tugas aktif"
              title="Lepas tugas aktif"
              className="p-1.5 text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] rounded-md hover:bg-[#F4F4F0] dark:hover:bg-[#232824] transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <p className="text-sm text-[#646B66] dark:text-[#98A09A]">
            Pilih salah satu tugas di daftar untuk melacak sesi
          </p>
        )}
      </div>

      {/* Primary Controls */}
      <div className="flex items-center justify-center gap-3 w-full">
        <button
          type="button"
          onClick={onReset}
          aria-label="Atur ulang waktu"
          title="Atur ulang waktu"
          className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center px-3.5 text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] bg-[#F4F4F0] dark:bg-[#222723] hover:bg-[#EAEAE4] dark:hover:bg-[#2B312C] rounded-xl transition-colors duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A7C59]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onStartOrPause}
          className={`min-h-[48px] min-w-[144px] inline-flex items-center justify-center gap-2.5 px-7 py-3 text-base font-medium text-white rounded-xl transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 ${accent.buttonBg} ${accent.buttonHover} ${accent.focusOutline} focus-visible:outline-2 focus-visible:outline-offset-2`}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Jeda</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Mulai</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onSkip}
          aria-label="Lewati ke fase berikutnya"
          title="Lewati ke fase berikutnya"
          className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center px-3.5 text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] bg-[#F4F4F0] dark:bg-[#222723] hover:bg-[#EAEAE4] dark:hover:bg-[#2B312C] rounded-xl transition-colors duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A7C59]"
        >
          <SkipForward className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Quiet Cycle Footer */}
      <div className="mt-6 pt-5 border-t border-[#ECECE7] dark:border-[#242925] w-full flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[#646B66] dark:text-[#98A09A]">
        <span className="tabular-nums">
          Siklus {currentCycleNumber} dari {longBreakInterval}
        </span>
        <span aria-hidden="true">·</span>
        <span>Tekan Spasi untuk mulai atau jeda</span>
      </div>
    </section>
  );
}
