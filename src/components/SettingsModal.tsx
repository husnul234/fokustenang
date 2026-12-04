import { Volume2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { TimerSettings } from '../types/pomodoro';
import { playGentleChime } from '../utils/sound';

interface SettingsModalProps {
  isOpen: boolean;
  settings: TimerSettings;
  onClose: () => void;
  onSave: (nextSettings: TimerSettings) => void;
  onResetDefault: () => void;
}

export function SettingsModal({
  isOpen,
  settings,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2421]/30 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="w-full max-w-md bg-white border border-[#E5E4DF] rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#ECECE7] flex items-center justify-between">
          <h2 id="settings-title" className="font-display text-base font-semibold text-[#1F2421]">
            Pengaturan Timer
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#646B66] hover:text-[#1F2421] rounded-lg hover:bg-[#F4F4F0] transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Duration Settings */}
          <div>
            <h3 className="text-sm font-medium text-[#1F2421] mb-3">Durasi Sesi (menit)</h3>
            <div className="grid grid-cols-3 gap-3">
              <label className="block">
                <span className="block text-xs text-[#646B66] mb-1.5">Fokus</span>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={draft.focusMinutes}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, focusMinutes: Number(e.target.value) }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 font-mono tabular-nums text-sm text-[#1F2421] bg-[#F7F7F5] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#4A7C59] focus:bg-white"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-[#646B66] mb-1.5">Istirahat Pendek</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.shortBreakMinutes}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, shortBreakMinutes: Number(e.target.value) }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 font-mono tabular-nums text-sm text-[#1F2421] bg-[#F7F7F5] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#4A7C59] focus:bg-white"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-[#646B66] mb-1.5">Istirahat Panjang</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.longBreakMinutes}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, longBreakMinutes: Number(e.target.value) }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 font-mono tabular-nums text-sm text-[#1F2421] bg-[#F7F7F5] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#4A7C59] focus:bg-white"
                />
              </label>
            </div>
          </div>

          {/* Cycle & Auto-start */}
          <div className="pt-4 border-t border-[#ECECE7] space-y-3.5">
            <label className="flex items-center justify-between gap-4">
              <span className="text-sm text-[#1F2421]">Interval istirahat panjang</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={draft.longBreakInterval}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, longBreakInterval: Number(e.target.value) }))
                  }
                  className="w-16 min-h-[38px] px-2.5 py-1.5 text-center font-mono tabular-nums text-sm text-[#1F2421] bg-[#F7F7F5] border border-[#E5E4DF] rounded-lg focus:outline-none focus:border-[#4A7C59]"
                />
                <span className="text-xs text-[#646B66]">sesi</span>
              </div>
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[36px]">
              <span className="text-sm text-[#1F2421]">Mulai istirahat secara otomatis</span>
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
              <span className="text-sm text-[#1F2421]">Mulai fokus berikutnya otomatis</span>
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
          <div className="pt-4 border-t border-[#ECECE7] space-y-3.5">
            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[36px]">
              <span className="text-sm text-[#1F2421]">Lonceng lembut saat sesi selesai</span>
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
                  <span className="text-xs text-[#646B66] shrink-0">Volume</span>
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
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1F2421] bg-[#F4F4F0] hover:bg-[#EAEAE4] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#646B66]" aria-hidden="true" />
                  <span>Uji Suara</span>
                </button>
              </div>
            )}

            {notifPermission !== 'unsupported' && (
              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-sm text-[#1F2421]">Notifikasi desktop</span>
                {notifPermission === 'granted' ? (
                  <span className="text-xs text-[#4A7C59] font-medium">Aktif</span>
                ) : notifPermission === 'denied' ? (
                  <span className="text-xs text-[#646B66]">Diblokir browser</span>
                ) : (
                  <button
                    type="button"
                    onClick={requestNotifications}
                    className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#4A7C59] border border-[#4A7C59]/30 hover:bg-[#4A7C59]/5 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Izinkan Notifikasi
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#ECECE7] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onResetDefault();
                onClose();
              }}
              className="min-h-[42px] px-3 py-2 text-xs font-medium text-[#646B66] hover:text-[#1F2421] transition-colors whitespace-nowrap"
            >
              Kembalikan Default
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 text-sm font-medium text-[#646B66] hover:text-[#1F2421] rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 text-sm font-medium text-white bg-[#4A7C59] hover:bg-[#3E6A4B] rounded-xl transition-colors whitespace-nowrap"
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
