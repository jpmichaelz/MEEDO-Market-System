/**
 * High-reliability Audio Chime & Haptic feedback utility for mobile/desktop QR scanners.
 * Uses Web Audio API oscillator synthesis as a primary zero-asset, instant chime,
 * with graceful fallback to HTMLAudioElement and navigator.vibrate.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
        const AudioCtxClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
                .webkitAudioContext;
        if (!AudioCtxClass) return null;
        if (!audioCtx || audioCtx.state === 'closed') {
            audioCtx = new AudioCtxClass();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    } catch {
        return null;
    }
}

/**
 * Synthesizes a crisp, friendly 2-tone melodic success chime (E6 -> G#6 / B6).
 * Zero latency, doesn't depend on external audio file downloads.
 */
export function playScanSuccessTone(): void {
    if (typeof window === 'undefined') return;

    const ctx = getAudioContext();
    if (!ctx) {
        // Fallback to audio element if Web Audio isn't available
        try {
            const fallback = new Audio('/sounds/notif_sounds.wav');
            fallback.volume = 0.7;
            fallback.play().catch(() => {});
        } catch {
            /* ignore audio fallback playback errors */
        }
        return;
    }

    try {
        const now = ctx.currentTime;

        // Tone 1: 1318.51 Hz (E6)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1318.51, now);

        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.18, now + 0.015);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.13);

        // Tone 2: 1760.00 Hz (A6) or 1975.53 Hz (B6)
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1975.53, now + 0.07);

        gain2.gain.setValueAtTime(0, now + 0.07);
        gain2.gain.linearRampToValueAtTime(0.22, now + 0.085);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.07);
        osc2.stop(now + 0.3);
    } catch {
        try {
            const fallback = new Audio('/sounds/notif_sounds.wav');
            fallback.volume = 0.7;
            fallback.play().catch(() => {});
        } catch {
            /* ignore audio fallback playback errors */
        }
    }
}

/**
 * Triggers crisp, distinct haptic vibration patterns on supported mobile devices.
 * Short double-pulse: [45ms pulse, 40ms pause, 65ms pulse]
 */
export function triggerScanHaptic(): void {
    if (typeof window === 'undefined') return;
    if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
        try {
            navigator.vibrate([45, 40, 65]);
        } catch {
            /* ignore haptic vibration errors */
        }
    }
}

/**
 * Combined instant feedback trigger (both synthesized chime + mobile haptic vibration).
 */
export function triggerInstantScanFeedback(): void {
    playScanSuccessTone();
    triggerScanHaptic();
}
