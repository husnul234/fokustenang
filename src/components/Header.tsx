import { SlidersHorizontal } from 'lucide-react';
import { DailyStats } from '../types/pomodoro';

interface HeaderProps {
  dailyStats: DailyStats;
  onOpenSettings: () => void;
}

export function Header({ dailyStats, onOpenSettings }: HeaderProps) {
  return (
    <header className="w-full border-b border-[#E5E4DF] bg-white/80 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        <span className="font-display text-lg font-semibold tracking-tight text-[#1F2421] whitespace-nowrap shrink-0">
          TenangFokus
        </span>

        <div className="hidden sm:flex items-center gap-2 text-sm text-[#646B66] tabular-nums whitespace-nowrap">
          <span>Hari ini:</span>
          <span className="font-mono text-[#1F2421] font-medium">
            {dailyStats.completedFocusSessions}
          </span>
          <span>sesi</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[#1F2421] font-medium">
            {dailyStats.totalFocusMinutes}
          </span>
          <span>mnt fokus</span>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 text-sm font-medium text-[#1F2421] bg-transparent hover:bg-[#F1F1ED] border border-[#E5E4DF] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A7C59]"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#646B66]" aria-hidden="true" />
          <span>Pengaturan</span>
        </button>
      </div>
    </header>
  );
}
