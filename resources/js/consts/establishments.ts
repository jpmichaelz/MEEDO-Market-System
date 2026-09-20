import type { Stall } from '../pages/Market-Supervisor/Mapping/types';

/** Stall number prefixes by establishment */
export const STALL_NUMBER_PREFIXES: Record<string, string> = {
    public_gymnasium: 'GYM-',
    lambago_cafe_barangay_6: 'Lambago-',
    lambago_cafe_barangay_3: 'Lambago-',
    lambago_cafe: 'Lambago-',
    public_market: 'MARKET-',
    bus_terminal: 'TERMINAL-',
    memory_square: 'MS-',
};

/** User-friendly display names for establishments */
export const ESTABLISHMENT_DISPLAY_NAMES: Record<string, string> = {
    public_gymnasium: 'Public Gymnasium',
    lambago_cafe_barangay_6: 'Lambago Cafe (Brgy 6)',
    lambago_cafe_barangay_3: 'Lambago Cafe (Brgy 3)',
    lambago_cafe: 'Lambago Cafe',
    public_market: 'Public Market',
    bus_terminal: 'Bus Terminal',
    memory_square: 'Memory Square',
};

/** Get display name for an establishment */
export const getEstablishmentDisplayName = (establishment: string): string => {
    return (
        ESTABLISHMENT_DISPLAY_NAMES[establishment] ||
        establishment
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (l) => l.toUpperCase())
    );
};

/** Default section IDs by establishment */
export const AUTO_SECTION_IDS: Record<string, number | null> = {
    public_market: null, // Section is chosen dynamically from available sections
    public_gymnasium: null,
    bus_terminal: null,
    lambago_cafe_barangay_6: null,
    lambago_cafe_barangay_3: null,
    lambago_cafe: null,
    memory_square: null,
};

/** Get stall number prefix for an establishment (handles 'all' -> public_gymnasium) */
export const getStallNumberPrefix = (establishment: string): string => {
    const effective =
        establishment === 'all' ? 'public_gymnasium' : establishment;
    return STALL_NUMBER_PREFIXES[effective] || 'STALL-';
};

/** Get auto-assigned section ID for an establishment */
export const getAutoSectionId = (establishment: string): number | null => {
    const effective =
        establishment === 'all' ? 'public_gymnasium' : establishment;
    return AUTO_SECTION_IDS[effective] ?? null;
};

/**
 * Calculate the next auto-incrementing stall number for an establishment and optional section.
 * Each establishment (and section in Public Market) maintains its own independent count starting from 1.
 * e.g., First stall in Bus Terminal -> "TERMINAL-1"
 * First stall in Meat Section -> "MARKET-1"
 * If GYM-7 is the latest assigned in Gymnasium -> returns "GYM-8"
 */
export const getNextStallNumber = (
    establishment: string,
    stalls: Stall[] | Map<string, Stall>,
    sectionId?: number | null,
    customPrefix?: string,
): string => {
    const effective =
        establishment === 'all' ? 'public_gymnasium' : establishment;
    const prefix = customPrefix || getStallNumberPrefix(effective);

    const stallList =
        stalls instanceof Map ? Array.from(stalls.values()) : stalls;

    // Filter strictly for stalls belonging to the active establishment (and section if applicable)
    const estStalls = stallList.filter((s) => {
        const matchesEst =
            s.establishment === effective ||
            (!s.establishment &&
                s.stall_number &&
                s.stall_number.toUpperCase().startsWith(prefix.toUpperCase()));

        if (!matchesEst) return false;

        // If section is specified (for public_market), scope by section
        if (
            effective === 'public_market' &&
            sectionId !== undefined &&
            sectionId !== null
        ) {
            return s.section_id === sectionId;
        }

        return true;
    });

    const escapedPrefix = prefix.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`^${escapedPrefix}(\\d+)$`, 'i');

    // 1. Sort by ID descending to check the most recently assigned stall matching the prefix
    const sortedByLatest = [...estStalls].sort(
        (a, b) => (b.id || 0) - (a.id || 0),
    );

    for (const stall of sortedByLatest) {
        if (!stall.stall_number) continue;
        const match = stall.stall_number.match(regex);
        if (match && match[1]) {
            const lastAssignedNum = parseInt(match[1], 10);
            if (!isNaN(lastAssignedNum) && lastAssignedNum > 0) {
                return `${prefix}${lastAssignedNum + 1}`;
            }
        }
    }

    // 2. Scan for max number among stalls strictly matching this prefix in this establishment/section
    let maxNumber = 0;
    for (const stall of estStalls) {
        if (!stall.stall_number) continue;
        const match = stall.stall_number.match(regex);
        if (match && match[1]) {
            const num = parseInt(match[1], 10);
            if (!isNaN(num) && num > maxNumber) {
                maxNumber = num;
            }
        }
    }

    // Default to 1 if no stalls with this prefix exist in this establishment/section
    const nextNum = maxNumber > 0 ? maxNumber + 1 : 1;
    return `${prefix}${nextNum}`;
};
