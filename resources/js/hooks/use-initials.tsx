import { useCallback } from 'react';

export type GetInitialsFn = (fullName: string) => string;

export function useInitials(): GetInitialsFn {
    return useCallback((fullName: string): string => {
        // Defensive checks
        if (fullName === null || fullName === undefined) return '';
        if (typeof fullName !== 'string') return '';

        const trimmedName = fullName.trim();
        if (trimmedName.length === 0) return '';

        const names = trimmedName.split(' ');

        if (names.length === 0) return '';
        if (names.length === 1) return names[0].charAt(0).toUpperCase();

        const firstInitial = names[0].charAt(0);
        const lastInitial = names[names.length - 1].charAt(0);

        return `${firstInitial}${lastInitial}`.toUpperCase();
    }, []);
}
