import { Moon, SlidersHorizontal, Sun } from 'lucide-react';
import { DailyStats } from '../types/pomodoro';

interface HeaderProps {
  dailyStats: DailyStats;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function Header({
  dailyStats,
  resolvedTheme,
  onToggleTheme,
  onOpenSettings,
}: HeaderProps) {
  const isDark = resolvedTheme === 'dark';

  return (
    <header className="w-full border-b border-[#E5E4DF] dark:border-[#262B27] bg-white/80 dark:bg-[#161A17]/85 backdrop-blur-sm sticky top-0 z-30 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        <span className="font-display text-lg font-semibold tracking-tight text-[#1F2421] dark:text-[#ECEFEA] whitespace-nowrap shrink-0">
          TenangFokus
        </span>

        <div className="hidden sm:flex items-center gap-2 text-sm text-[#646B66] dark:text-[#98A09A] tabular-nums whitespace-nowrap">
          <span>Hari ini:</span>
          <span className="font-mono text-[#1F2421] dark:text-[#ECEFEA] font-medium">
            {dailyStats.completedFocusSessions}
          </span>
          <span>sesi</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[#1F2421] dark:text-[#ECEFEA] font-medium">
            {dailyStats.totalFocusMinutes}
          </span>
          <span>mnt fokus</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
            title={isDark ? 'Mode terang' : 'Mode gelap'}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] bg-transparent hover:bg-[#F1F1ED] dark:hover:bg-[#222723] border border-[#E5E4DF] dark:border-[#2A302B] rounded-lg transition-colors duration-150 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A7C59]"
          >
            {isDark ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Pengaturan"
            title="Pengaturan"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] bg-transparent hover:bg-[#F1F1ED] dark:hover:bg-[#222723] border border-[#E5E4DF] dark:border-[#2A302B] rounded-lg transition-colors duration-150 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A7C59]"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
