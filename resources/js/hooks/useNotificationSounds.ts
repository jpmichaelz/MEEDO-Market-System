import { useRef, useCallback } from 'react';

export function useNotificationSound(src: string = '/sounds/notif_sounds.wav') {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const play = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(src);
        audioRef.current.volume = 0.6;
      }
      audioRef.current.currentTime = 0;
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Fallback if the cached audio instance fails
          const fallback = new Audio(src);
          fallback.volume = 0.6;
          fallback.play().catch(() => {});
        });
      }
    } catch {
      try {
        new Audio(src).play().catch(() => {});
      } catch {}
    }
  }, [src]);

  return play;
}