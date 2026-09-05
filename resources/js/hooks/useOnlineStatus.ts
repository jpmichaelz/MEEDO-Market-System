import { useCallback, useEffect, useRef, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ConnectionState {
    /** Confirmed via heartbeat fetch — reliable even on captive portals */
    isOnline: boolean;
    /** Raw navigator.onLine — fast but unreliable on captive portals */
    isNavigatorOnline: boolean;
    /** True while we went offline and the heartbeat is in-flight to confirm reconnect */
    isReconnecting: boolean;
    /** Timestamp of last confirmed-online heartbeat response */
    lastOnlineAt: Date | null;
    /** Timestamp of last heartbeat attempt (success or failure) */
    lastCheckedAt: Date | null;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const HEARTBEAT_URL = '/api/ping';
const HEARTBEAT_TIMEOUT_MS = 5_000; // 5s — fail fast

// ─── Core hook ───────────────────────────────────────────────────────────────

/**
 * useConnectionState
 *
 * Dual-detection strategy:
 *   1. navigator.onLine  → instant response (unreliable on captive portals)
 *   2. Heartbeat fetch   → confirms real internet access
 *
 * On disconnect  → isOnline = false immediately (no heartbeat needed)
 * On reconnect   → isReconnecting = true, heartbeat fires, then isOnline = true
 */
export function useConnectionState(): ConnectionState {
    const [state, setState] = useState<ConnectionState>(() => ({
        isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
        isNavigatorOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
        isReconnecting: false,
        lastOnlineAt: null,
        lastCheckedAt: null,
    }));

    // Guard: prevent duplicate heartbeats if events fire rapidly
    const heartbeatInFlight = useRef(false);

    const runHeartbeat = useCallback(async () => {
        if (heartbeatInFlight.current) return;
        heartbeatInFlight.current = true;

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), HEARTBEAT_TIMEOUT_MS);

        try {
            await fetch(HEARTBEAT_URL, {
                method: 'GET',
                cache: 'no-store',
                signal: controller.signal,
            });
            // Heartbeat succeeded — confirmed online
            const now = new Date();
            setState((prev) => ({
                ...prev,
                isOnline: true,
                isReconnecting: false,
                lastOnlineAt: now,
                lastCheckedAt: now,
            }));
        } catch {
            // Heartbeat failed — still offline (or captive portal)
            const now = new Date();
            setState((prev) => ({
                ...prev,
                isOnline: false,
                isReconnecting: false,
                lastCheckedAt: now,
            }));
        } finally {
            clearTimeout(timeout);
            heartbeatInFlight.current = false;
        }
    }, []);

    useEffect(() => {
        const handleOffline = () => {
            // navigator says we're offline — believe it immediately, no heartbeat needed
            setState((prev) => ({
                ...prev,
                isOnline: false,
                isNavigatorOnline: false,
                isReconnecting: false,
            }));
        };

        const handleOnline = () => {
            // navigator says we're back — don't trust it yet, run heartbeat first
            setState((prev) => ({
                ...prev,
                isNavigatorOnline: true,
                isReconnecting: true,
            }));
            runHeartbeat();
        };

        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);

        // Initial heartbeat on mount only if navigator already says online,
        // so the confirmed isOnline gets its first timestamp
        if (typeof navigator !== 'undefined' && navigator.onLine) {
            runHeartbeat();
        }

        return () => {
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnline);
        };
    }, [runHeartbeat]);

    return state;
}

// ─── Backward-compatible alias ────────────────────────────────────────────────

/**
 * useOnlineStatus (original API — preserved for backward compatibility)
 *
 * Returns a plain boolean. NetworkStatusBanner and any other existing
 * consumers continue to work without any changes.
 *
 * New code should prefer useConnectionState() for the full state object.
 */
export function useOnlineStatus(): boolean {
    const { isOnline } = useConnectionState();
    return isOnline;
}
