import { router } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';

let pendingUrl: string | null = null;
let failedOfflineUrl: string | null = null;
const listeners = new Set<() => void>();

function emit() {
    listeners.forEach((listener) => listener());
}

export function setOptimisticUrl(url: string | null) {
    pendingUrl = url;
    emit();
}

export function setFailedOfflineUrl(url: string | null) {
    failedOfflineUrl = url;
    emit();
}

export function getOptimisticUrl() {
    return pendingUrl;
}

export function getFailedOfflineUrl() {
    return failedOfflineUrl;
}

export function subscribeOptimisticUrl(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useOptimisticNavigation() {
    const pendingUrl = useSyncExternalStore(
        subscribeOptimisticUrl,
        getOptimisticUrl,
        () => null,
    );

    const failedOfflineUrl = useSyncExternalStore(
        subscribeOptimisticUrl,
        getFailedOfflineUrl,
        () => null,
    );

    return {
        isNavigating: pendingUrl !== null,
        pendingUrl,
        failedOfflineUrl,
        clearFailedOfflineUrl: () => setFailedOfflineUrl(null),
    };
}

export function prepareOptimisticNavigation(
    href: string | { url: string } | undefined,
) {
    if (!href) {
        return;
    }

    const urlString = typeof href === 'string' ? href : href.url;

    if (!urlString || urlString === '#') {
        return;
    }

    const pathname = urlString.startsWith('http')
        ? new URL(urlString).pathname
        : urlString.split('?')[0];

    if (pathname !== window.location.pathname) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setFailedOfflineUrl(pathname);
            setOptimisticUrl(null);
            return;
        }
        setFailedOfflineUrl(null);
        setOptimisticUrl(pathname);
    }
}

let initialized = false;

export function initOptimisticNavigation() {
    if (initialized) {
        return;
    }

    initialized = true;

    router.on('before', (event) => {
        const { visit } = event.detail;

        if (
            visit.method === 'get' &&
            visit.url.pathname !== window.location.pathname
        ) {
            if (typeof navigator !== 'undefined' && !navigator.onLine) {
                setFailedOfflineUrl(visit.url.pathname);
                setOptimisticUrl(null);
                event.preventDefault();
                return;
            }
            setOptimisticUrl(visit.url.pathname);
        }
    });

    router.on('navigate', () => {
        setOptimisticUrl(null);
        setFailedOfflineUrl(null);
    });

    router.on('finish', () => {
        setOptimisticUrl(null);
    });

    router.on('cancel', () => setOptimisticUrl(null));

    router.on('error', () => {
        setOptimisticUrl(null);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setFailedOfflineUrl(pendingUrl || window.location.pathname);
        }
    });

    router.on('invalid', () => {
        setOptimisticUrl(null);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setFailedOfflineUrl(pendingUrl || window.location.pathname);
        }
    });

    router.on('exception', () => {
        setOptimisticUrl(null);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setFailedOfflineUrl(pendingUrl || window.location.pathname);
        }
    });
}
