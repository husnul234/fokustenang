import { Volume2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { ThemePreference, TimerSettings } from '../types/pomodoro';
import { playGentleChime } from '../utils/sound';

interface SettingsModalProps {
  isOpen: boolean;
  settings: TimerSettings;
  themePreference: ThemePreference;
  onChangeThemePreference: (pref: ThemePreference) => void;
  onClose: () => void;
  onSave: (nextSettings: TimerSettings) => void;
  onResetDefault: () => void;
}

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
  { value: 'system', label: 'Ikuti Sistem' },
];

export function SettingsModal({
  isOpen,
  settings,
  themePreference,
  onChangeThemePreference,
  onClose,
  onSave,
  onResetDefault,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<TimerSettings>(settings);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () => {
      if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
      return Notification.permission;
    }
  );

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setNotifPermission(Notification.permission);
      }
    }
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...draft,
      focusMinutes: Math.min(90, Math.max(1, draft.focusMinutes || 25)),
      shortBreakMinutes: Math.min(60, Math.max(1, draft.shortBreakMinutes || 5)),
      longBreakMinutes: Math.min(60, Math.max(1, draft.longBreakMinutes || 15)),
      longBreakInterval: Math.min(8, Math.max(2, draft.longBreakInterval || 4)),
    });
    onClose();
  };

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
    } catch {
      // Abaikan jika gagal meminta izin
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2421]/30 dark:bg-black/60 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="w-full max-w-md bg-white dark:bg-[#181C19] border border-[#E5E4DF] dark:border-[#272D28] rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#ECECE7] dark:border-[#242925] flex items-center justify-between">
          <h2
            id="settings-title"
            className="font-display text-base font-semibold text-[#1F2421] dark:text-[#ECEFEA]"
          >
            Pengaturan Timer
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] rounded-lg hover:bg-[#F4F4F0] dark:hover:bg-[#222723] transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Theme Selection */}
          <div>
            <h3 className="text-sm font-medium text-[#1F2421] dark:text-[#ECEFEA] mb-3">
              Tampilan Tema
            </h3>
            <div
              role="radiogroup"
              aria-label="Pilih tema tampilan"
              className="grid grid-cols-3 gap-1 p-1 bg-[#F4F4F0] dark:bg-[#121513] rounded-xl"
            >
              {THEME_OPTIONS.map((opt) => {
                const isSelected = themePreference === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onChangeThemePreference(opt.value)}
                    className={`min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-white dark:bg-[#232824] text-[#1F2421] dark:text-[#ECEFEA] shadow-xs'
                        : 'text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration Settings */}
          <div className="pt-4 border-t border-[#ECECE7] dark:border-[#242925]">
            <h3 className="text-sm font-medium text-[#1F2421] dark:text-[#ECEFEA] mb-3">
              Durasi Sesi (menit)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <label className="block">
                <span className="block text-xs text-[#646B66] dark:text-[#98A09A] mb-1.5">
                  Fokus
                </span>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={draft.focusMinutes}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, focusMinutes: Number(e.target.value) }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 font-mono tabular-nums text-sm text-[#1F2421] dark:text-[#ECEFEA] bg-[#F7F7F5] dark:bg-[#121613] border border-[#E5E4DF] dark:border-[#2A302B] rounded-xl focus:outline-none focus:border-[#4A7C59] dark:focus:border-[#6BA67D] focus:bg-white dark:focus:bg-[#181C19]"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-[#646B66] dark:text-[#98A09A] mb-1.5">
                  Istirahat Pendek
                </span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.shortBreakMinutes}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, shortBreakMinutes: Number(e.target.value) }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 font-mono tabular-nums text-sm text-[#1F2421] dark:text-[#ECEFEA] bg-[#F7F7F5] dark:bg-[#121613] border border-[#E5E4DF] dark:border-[#2A302B] rounded-xl focus:outline-none focus:border-[#4A7C59] dark:focus:border-[#6BA67D] focus:bg-white dark:focus:bg-[#181C19]"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-[#646B66] dark:text-[#98A09A] mb-1.5">
                  Istirahat Panjang
                </span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.longBreakMinutes}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, longBreakMinutes: Number(e.target.value) }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 font-mono tabular-nums text-sm text-[#1F2421] dark:text-[#ECEFEA] bg-[#F7F7F5] dark:bg-[#121613] border border-[#E5E4DF] dark:border-[#2A302B] rounded-xl focus:outline-none focus:border-[#4A7C59] dark:focus:border-[#6BA67D] focus:bg-white dark:focus:bg-[#181C19]"
                />
              </label>
            </div>
          </div>

          {/* Cycle & Auto-start */}
          <div className="pt-4 border-t border-[#ECECE7] dark:border-[#242925] space-y-3.5">
            <label className="flex items-center justify-between gap-4">
              <span className="text-sm text-[#1F2421] dark:text-[#ECEFEA]">
                Interval istirahat panjang
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={draft.longBreakInterval}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, longBreakInterval: Number(e.target.value) }))
                  }
                  className="w-16 min-h-[38px] px-2.5 py-1.5 text-center font-mono tabular-nums text-sm text-[#1F2421] dark:text-[#ECEFEA] bg-[#F7F7F5] dark:bg-[#121613] border border-[#E5E4DF] dark:border-[#2A302B] rounded-lg focus:outline-none focus:border-[#4A7C59] dark:focus:border-[#6BA67D]"
                />
                <span className="text-xs text-[#646B66] dark:text-[#98A09A]">sesi</span>
              </div>
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[36px]">
              <span className="text-sm text-[#1F2421] dark:text-[#ECEFEA]">
                Mulai istirahat secara otomatis
              </span>
              <input
                type="checkbox"
                checked={draft.autoStartBreaks}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, autoStartBreaks: e.target.checked }))
                }
                className="w-4 h-4 accent-[#4A7C59] rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[36px]">
              <span className="text-sm text-[#1F2421] dark:text-[#ECEFEA]">
                Mulai fokus berikutnya otomatis
              </span>
              <input
                type="checkbox"
                checked={draft.autoStartFocus}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, autoStartFocus: e.target.checked }))
                }
                className="w-4 h-4 accent-[#4A7C59] rounded cursor-pointer"
              />
            </label>
          </div>

          {/* Sound & Notification */}
          <div className="pt-4 border-t border-[#ECECE7] dark:border-[#242925] space-y-3.5">
            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[36px]">
              <span className="text-sm text-[#1F2421] dark:text-[#ECEFEA]">
                Lonceng lembut saat sesi selesai
              </span>
              <input
                type="checkbox"
                checked={draft.soundEnabled}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, soundEnabled: e.target.checked }))
                }
                className="w-4 h-4 accent-[#4A7C59] rounded cursor-pointer"
              />
            </label>

            {draft.soundEnabled && (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-xs text-[#646B66] dark:text-[#98A09A] shrink-0">
                    Volume
                  </span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.1}
                    value={draft.soundVolume}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, soundVolume: Number(e.target.value) }))
                    }
                    className="w-full accent-[#4A7C59]"
                    aria-label="Volume suara lonceng"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => playGentleChime(draft.soundVolume)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1F2421] dark:text-[#ECEFEA] bg-[#F4F4F0] dark:bg-[#222723] hover:bg-[#EAEAE4] dark:hover:bg-[#2B312C] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2
                    className="w-3.5 h-3.5 text-[#646B66] dark:text-[#98A09A]"
                    aria-hidden="true"
                  />
                  <span>Uji Suara</span>
                </button>
              </div>
            )}

            {notifPermission !== 'unsupported' && (
              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-sm text-[#1F2421] dark:text-[#ECEFEA]">
                  Notifikasi desktop
                </span>
                {notifPermission === 'granted' ? (
                  <span className="text-xs text-[#4A7C59] dark:text-[#7EB58D] font-medium">
                    Aktif
                  </span>
                ) : notifPermission === 'denied' ? (
                  <span className="text-xs text-[#646B66] dark:text-[#98A09A]">
                    Diblokir browser
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={requestNotifications}
                    className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#4A7C59] dark:text-[#7EB58D] border border-[#4A7C59]/30 dark:border-[#6BA67D]/35 hover:bg-[#4A7C59]/5 dark:hover:bg-[#6BA67D]/10 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Izinkan Notifikasi
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#ECECE7] dark:border-[#242925] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onResetDefault();
                onClose();
              }}
              className="min-h-[42px] px-3 py-2 text-xs font-medium text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] transition-colors whitespace-nowrap"
            >
              Kembalikan Default
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 text-sm font-medium text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 text-sm font-medium text-white bg-[#4A7C59] hover:bg-[#3E6A4B] dark:hover:bg-[#578E67] rounded-xl transition-colors whitespace-nowrap"
              >
                Simpan
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
