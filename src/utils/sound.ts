let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playGentleChime(volume = 0.6): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const safeVolume = Math.min(1, Math.max(0.05, volume));
  const now = ctx.currentTime;

  // Dua nada lonceng lembut berurutan (E5 -> B5) dengan peluruhan halus
  const notes = [
    { freq: 659.25, delay: 0, duration: 1.4, peak: 0.22 * safeVolume },
    { freq: 987.77, delay: 0.16, duration: 1.6, peak: 0.16 * safeVolume },
    { freq: 1318.51, delay: 0.32, duration: 1.8, peak: 0.1 * safeVolume },
  ];

  notes.forEach(({ freq, delay, duration, peak }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + delay);

    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.linearRampToValueAtTime(peak, now + delay + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.05);
  });
}

export function sendBrowserNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, { body });
    } catch {
      // Abaikan jika browser memblokir notifikasi di dalam iframe
    }
  }
}
