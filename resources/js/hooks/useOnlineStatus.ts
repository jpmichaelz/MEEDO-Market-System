import { useCallback, useEffect, useRef, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ConnectionStateData {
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

export interface ConnectionState extends ConnectionStateData {
    /** Manually trigger connection re-check (heartbeat ping) */
    retry: () => Promise<void>;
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
// Module-level cache so we do not flood /api/ping on every page navigation
let hasConfirmedInitialOnline = false;

export function useConnectionState(): ConnectionState {
    const [state, setState] = useState<ConnectionStateData>(() => ({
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
            hasConfirmedInitialOnline = true;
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
            setState((prev) => ({
                ...prev,
                isOnline: false,
                isNavigatorOnline: false,
                isReconnecting: false,
            }));
        };

        const handleOnline = () => {
            setState((prev) => ({
                ...prev,
                isNavigatorOnline: true,
                isReconnecting: true,
            }));
            runHeartbeat();
        };

        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);

        // Run initial heartbeat once on initial load (not on every component re-mount)
        if (
            typeof navigator !== 'undefined' &&
            navigator.onLine &&
            !hasConfirmedInitialOnline
        ) {
            runHeartbeat();
        }

        return () => {
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnline);
        };
    }, [runHeartbeat]);

    return {
        ...state,
        retry: runHeartbeat,
    };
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
