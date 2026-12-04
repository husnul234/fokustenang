import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { TaskPanel } from './components/TaskPanel';
import { TimerPanel } from './components/TimerPanel';
import { Toast } from './components/Toast';
import { usePomodoro } from './hooks/usePomodoro';
import { useTheme } from './hooks/useTheme';
import { TimerMode } from './types/pomodoro';

const MODE_CANVAS_BG: Record<TimerMode, string> = {
  focus: 'bg-[#F5F7F5] dark:bg-[#111412]',
  shortBreak: 'bg-[#F4F6F8] dark:bg-[#101417]',
  longBreak: 'bg-[#F6F5F8] dark:bg-[#131217]',
};

export default function App() {
  const {
    mode,
    isRunning,
    remainingMs,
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
  } = usePomodoro();

  const { themePreference, resolvedTheme, setThemePreference, toggleTheme } = useTheme();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Pintasan keyboard Spasi untuk Mulai/Jeda saat tidak sedang mengetik
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSettingsOpen) return;
      if (e.code !== 'Space') return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.isContentEditable)
      ) {
        return;
      }

      e.preventDefault();
      startOrPause();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen, startOrPause]);

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-500 ${MODE_CANVAS_BG[mode]}`}
    >
      <Header
        dailyStats={dailyStats}
        resolvedTheme={resolvedTheme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Ringkasan harian ringkas khusus tampilan ponsel */}
        <div className="sm:hidden mb-4 text-center text-xs text-[#646B66] dark:text-[#98A09A] tabular-nums">
          <span>Hari ini: </span>
          <span className="font-mono text-[#1F2421] dark:text-[#ECEFEA] font-medium">
            {dailyStats.completedFocusSessions}
          </span>
          <span> sesi</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span className="font-mono text-[#1F2421] dark:text-[#ECEFEA] font-medium">
            {dailyStats.totalFocusMinutes}
          </span>
          <span> mnt fokus</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <TimerPanel
              mode={mode}
              isRunning={isRunning}
              remainingMs={remainingMs}
              progressRatio={progressRatio}
              sessionsCompletedInCycle={sessionsCompletedInCycle}
              longBreakInterval={settings.longBreakInterval}
              activeTask={activeTask}
              onSelectMode={selectMode}
              onStartOrPause={startOrPause}
              onReset={resetTimer}
              onSkip={skipPhase}
              onClearActiveTask={() => selectActiveTask(null)}
            />
          </div>

          <div className="lg:col-span-6">
            <TaskPanel
              tasks={tasks}
              activeTaskId={activeTaskId}
              onAddTask={addTask}
              onToggleTask={toggleTaskCompleted}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onClearCompleted={clearCompletedTasks}
              onSelectActiveTask={selectActiveTask}
            />
          </div>
        </div>
      </main>

      <footer className="py-5 px-4 text-center text-xs text-[#646B66] dark:text-[#98A09A]">
        <span>Tersimpan otomatis di browser Anda</span>
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span>Tanpa perlu akun</span>
      </footer>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        themePreference={themePreference}
        onChangeThemePreference={setThemePreference}
        onClose={() => setIsSettingsOpen(false)}
        onSave={updateSettings}
        onResetDefault={resetSettingsToDefault}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
