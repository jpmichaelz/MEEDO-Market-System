import { router } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';

let pendingUrl: string | null = null;
const listeners = new Set<() => void>();

function emit() {
    listeners.forEach((listener) => listener());
}

export function setOptimisticUrl(url: string | null) {
    pendingUrl = url;
    emit();
}

export function getOptimisticUrl() {
    return pendingUrl;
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

    return {
        isNavigating: pendingUrl !== null,
        pendingUrl,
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
            setOptimisticUrl(visit.url.pathname);
        }
    });

    router.on('navigate', () => setOptimisticUrl(null));

    router.on('finish', (event) => {
        if (event.detail.visit.cancelled || event.detail.visit.interrupted) {
            setOptimisticUrl(null);
        }
    });

    router.on('cancel', () => setOptimisticUrl(null));
    router.on('error', () => setOptimisticUrl(null));
}
