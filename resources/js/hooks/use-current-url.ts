import type { InertiaLinkProps } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';
import {
    getOptimisticUrl,
    subscribeOptimisticUrl,
} from '@/lib/optimistic-navigation';
import { toUrl } from '@/lib/utils';

export type IsCurrentUrlFn = (
    urlToCheck: NonNullable<InertiaLinkProps['href']>,
    currentUrl?: string,
) => boolean;

export type WhenCurrentUrlFn = <TIfTrue, TIfFalse = null>(
    urlToCheck: NonNullable<InertiaLinkProps['href']>,
    ifTrue: TIfTrue,
    ifFalse?: TIfFalse,
) => TIfTrue | TIfFalse;

export type UseCurrentUrlReturn = {
    currentUrl: string;
    isCurrentUrl: IsCurrentUrlFn;
    whenCurrentUrl: WhenCurrentUrlFn;
};

export function useCurrentUrl(): UseCurrentUrlReturn {
    const page = usePage();
    const pendingUrl = useSyncExternalStore(
        subscribeOptimisticUrl,
        getOptimisticUrl,
        () => null,
    );
    const currentUrlPath =
        pendingUrl ??
        new URL(page.url, window?.location.origin).pathname;

    const isCurrentUrl: IsCurrentUrlFn = (
        urlToCheck: NonNullable<InertiaLinkProps['href']>,
        currentUrl?: string,
    ) => {
        const urlToCompare = currentUrl ?? currentUrlPath;
        const urlString = toUrl(urlToCheck);

        let targetPath = urlString;
        let targetSearch = '';

        try {
            const origin =
                typeof window !== 'undefined'
                    ? window.location.origin
                    : 'http://localhost';
            const parsedTarget = new URL(urlString, origin);
            targetPath = parsedTarget.pathname;
            targetSearch = parsedTarget.search;
        } catch {
            // fallback to raw urlString
        }

        const normalizedTarget =
            targetPath.length > 1 && targetPath.endsWith('/')
                ? targetPath.slice(0, -1)
                : targetPath;

        const normalizedCompare =
            urlToCompare.length > 1 && urlToCompare.endsWith('/')
                ? urlToCompare.slice(0, -1)
                : urlToCompare;

        // If target specifies query params, check both pathname and query
        if (targetSearch) {
            const origin =
                typeof window !== 'undefined'
                    ? window.location.origin
                    : 'http://localhost';
            const compareSearch = new URL(
                pendingUrl ?? page.url,
                origin,
            ).search;
            return (
                normalizedTarget === normalizedCompare &&
                targetSearch === compareSearch
            );
        }

        // Exact match
        if (normalizedTarget === normalizedCompare) {
            return true;
        }

        // Nested sub-route match (e.g. /market-supervisor/manage-payments/rental/1 under /market-supervisor/manage-payments)
        if (
            normalizedTarget !== '/' &&
            normalizedCompare.startsWith(normalizedTarget + '/')
        ) {
            return true;
        }

        // Route family / alias mappings (e.g. /vendor/payment-history belongs to /vendor/billing, /vendor/vendorqrcode belongs to /vendor/mystall)
        const routeAliases: Record<string, string[]> = {
            '/vendor/billing': ['/vendor/payment-history'],
            '/vendor/mystall': ['/vendor/vendorqrcode'],
            '/head/manage-users': ['/head/users'],
        };

        const aliases = routeAliases[normalizedTarget];
        if (aliases) {
            for (const alias of aliases) {
                if (
                    normalizedCompare === alias ||
                    normalizedCompare.startsWith(alias + '/')
                ) {
                    return true;
                }
            }
        }

        return false;
    };

    const whenCurrentUrl: WhenCurrentUrlFn = <TIfTrue, TIfFalse = null>(
        urlToCheck: NonNullable<InertiaLinkProps['href']>,
        ifTrue: TIfTrue,
        ifFalse: TIfFalse = null as TIfFalse,
    ): TIfTrue | TIfFalse => {
        return isCurrentUrl(urlToCheck) ? ifTrue : ifFalse;
    };

    return {
        currentUrl: currentUrlPath,
        isCurrentUrl,
        whenCurrentUrl,
    };
}
