/** Stall number prefixes by establishment */
export const STALL_NUMBER_PREFIXES: Record<string, string> = {
    public_gymnasium: 'GYM-',
    lambago_cafe_barangay_6: 'Lambago-',
    lambago_cafe_barangay_3: 'Lambago-',
    lambago_cafe: 'Lambago-',
    public_market: 'PM-',
    bus_terminal: 'BT-',
};

/** Default section IDs by establishment */
export const AUTO_SECTION_IDS: Record<string, number | null> = {
    public_market: 14,
    public_gymnasium: null,
    bus_terminal: null,
    lambago_cafe_barangay_6: null,
    lambago_cafe_barangay_3: null,
    lambago_cafe: null,
};

/** Get stall number prefix for an establishment (handles 'all' -> public_gymnasium) */
export const getStallNumberPrefix = (establishment: string): string => {
    const effective =
        establishment === 'all' ? 'public_gymnasium' : establishment;
    return STALL_NUMBER_PREFIXES[effective] || '';
};

/** Get auto-assigned section ID for an establishment */
export const getAutoSectionId = (establishment: string): number | null => {
    const effective =
        establishment === 'all' ? 'public_gymnasium' : establishment;
    return AUTO_SECTION_IDS[effective] ?? null;
};
