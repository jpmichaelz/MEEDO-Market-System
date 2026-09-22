/**
 * MEEDO Market System - Color Constants
 *
 * Centralized color management for the market system.
 * Includes brand colors, status colors, role colors, chart colors, and more.
 *
 * @see PROJECT_CONTEXT.md for system architecture details
 */

// ============================================================================
// Types
// ============================================================================

export interface ColorPalette {
    /** Main color value (HEX or OKLCH) */
    main: string;
    /** Light variant for backgrounds, hover states */
    light: string;
    /** Dark variant for text, borders */
    dark: string;
    /** Dark mode variant */
    darkMode?: string;
}

export interface StatusColor {
    /** Background color class */
    bg: string;
    /** Text color class */
    text: string;
    /** Border color class */
    border: string;
    /** HEX color value */
    hex: string;
}

export interface ChartColors {
    1: string;
    2: string;
    3: string;
    4: string;
    5: string;
}

/** SVG map fill/stroke colors — canonical source for stall map rendering */
export interface StallSvgColors {
    fill: string;
    stroke: string;
    opacity: string;
}

/** @deprecated Use StallSvgColors — kept for backward compatibility */
export type StallColors = StallSvgColors;

export interface StallDrawerTheme {
    background: string;
    title: string;
    subtitle: string;
    content: string;
    contentBorder: string;
    contentIcon: string;
    contentHeading: string;
    contentBody: string;
}

export interface StallDrawerVendorTheme extends StallDrawerTheme {
    icon: string;
}

export interface StallFormStatusTheme {
    label: string;
    colorClass: string;
    background: string;
    borderClass: string;
    title: string;
    subtitle: string;
    hoverCloseClass: string;
    pingClass: string;
}

export interface StallFormHeaderTheme {
    background: string;
    title: string;
    subtitle: string;
    borderClass: string;
}

// ============================================================================
// Brand Colors
// ============================================================================

/**
 * Primary brand color - Blue (used for main actions, navigation, brand identity)
 */
export const BRAND_PRIMARY: ColorPalette = {
    main: 'oklch(0.45 0.18 220)',
    light: 'oklch(0.55 0.16 220)',
    dark: 'oklch(0.35 0.14 220)',
    darkMode: 'oklch(0.985 0 0)',
};

/**
 * Secondary brand color - Green (used for success states, available stalls)
 */
export const BRAND_SECONDARY: ColorPalette = {
    main: 'oklch(0.65 0.2 142)',
    light: 'oklch(0.75 0.18 142)',
    dark: 'oklch(0.55 0.16 142)',
};

/**
 * Accent color - Amber (used for warnings, pending states)
 */
export const BRAND_ACCENT: ColorPalette = {
    main: 'oklch(0.7 0.18 85)',
    light: 'oklch(0.8 0.16 85)',
    dark: 'oklch(0.6 0.14 85)',
};

/**
 * Destructive/Error color - Red (used for errors, occupied stalls, overdue payments)
 */
export const BRAND_DESTRUCTIVE: ColorPalette = {
    main: 'oklch(0.577 0.245 27.325)',
    light: 'oklch(0.677 0.225 27.325)',
    dark: 'oklch(0.477 0.205 27.325)',
    darkMode: 'oklch(0.396 0.141 25.723)',
};

// ============================================================================
// Stall Status Colors
// ============================================================================

/**
 * Canonical SVG stall colors for floor plan rendering and status indicators.
 * All stall fill/stroke values should be read from here.
 */
export const STALL_SVG_COLORS: Record<string, StallSvgColors> = {
    occupied: { fill: '#dc2626', stroke: '#991b1b', opacity: '0.7' },
    reserved: { fill: '#f59e0b', stroke: '#d97706', opacity: '0.8' },
    maintenance: { fill: '#6b7280', stroke: '#374151', opacity: '0.5' },
    available: { fill: '#22c55e', stroke: '#16a34a', opacity: '1' },
    selected: { fill: '#3b82f6', stroke: '#1d4ed8', opacity: '1' },
    unassigned: { fill: '#6b7280', stroke: '#374151', opacity: '1' },
    missed_payments: { fill: '#f59e0b', stroke: '#d97706', opacity: '0.8' },
};

/** Backward-compatible alias used by stallStatus utilities */
export const STATUS_COLORS = STALL_SVG_COLORS;

/**
 * Stall status color mappings for badges and UI labels
 */
export const STALL_STATUS_COLORS: Record<string, StatusColor> = {
    available: {
        bg: 'bg-green-500',
        text: 'text-green-700 dark:text-green-400',
        border: 'border-green-500',
        hex: STALL_SVG_COLORS.available.fill,
    },
    occupied: {
        bg: 'bg-red-500',
        text: 'text-red-700 dark:text-red-400',
        border: 'border-red-500',
        hex: STALL_SVG_COLORS.occupied.fill,
    },
    reserved: {
        bg: 'bg-amber-500',
        text: 'text-amber-700 dark:text-amber-400',
        border: 'border-amber-500',
        hex: STALL_SVG_COLORS.reserved.fill,
    },
    selected: {
        bg: 'bg-blue-500',
        text: 'text-blue-700 dark:text-blue-400',
        border: 'border-blue-500',
        hex: STALL_SVG_COLORS.selected.fill,
    },
    maintenance: {
        bg: 'bg-gray-500',
        text: 'text-gray-700 dark:text-gray-400',
        border: 'border-gray-500',
        hex: STALL_SVG_COLORS.maintenance.fill,
    },
    missed_payments: {
        bg: 'bg-amber-500',
        text: 'text-amber-700 dark:text-amber-400',
        border: 'border-amber-500',
        hex: STALL_SVG_COLORS.missed_payments.fill,
    },
};

/**
 * Stall drawer header/content themes keyed by stall status
 */
export const STALL_DRAWER_STATUS_THEMES: Record<string, StallDrawerTheme> = {
    available: {
        background:
            'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-800',
        title: 'text-green-700 dark:text-green-300',
        subtitle: 'text-green-800/80 dark:text-green-200/80',
        content: 'bg-green-50 dark:bg-green-900/20',
        contentBorder: 'border-green-200 dark:border-green-800',
        contentIcon: 'text-green-600 dark:text-green-400',
        contentHeading: 'text-green-900 dark:text-green-100',
        contentBody: 'text-green-800 dark:text-green-200',
    },
    occupied: {
        background:
            'bg-gradient-to-r from-red-100 to-rose-100 dark:from-red-900 dark:to-rose-800',
        title: 'text-red-700 dark:text-red-300',
        subtitle: 'text-red-800/80 dark:text-red-200/80',
        content: 'bg-red-50 dark:bg-red-900/20',
        contentBorder: 'border-red-200 dark:border-red-800',
        contentIcon: 'text-red-600 dark:text-red-400',
        contentHeading: 'text-red-900 dark:text-red-100',
        contentBody: 'text-red-800 dark:text-red-200',
    },
    reserved: {
        background:
            'bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900 dark:to-yellow-800',
        title: 'text-amber-700 dark:text-amber-300',
        subtitle: 'text-amber-800/80 dark:text-amber-200/80',
        content: 'bg-amber-50 dark:bg-amber-900/20',
        contentBorder: 'border-amber-200 dark:border-amber-800',
        contentIcon: 'text-amber-600 dark:text-amber-400',
        contentHeading: 'text-amber-900 dark:text-amber-100',
        contentBody: 'text-amber-800 dark:text-amber-200',
    },
    maintenance: {
        background:
            'bg-gradient-to-r from-gray-100 to-slate-100 dark:from-gray-900 dark:to-slate-800',
        title: 'text-gray-700 dark:text-gray-300',
        subtitle: 'text-gray-800/80 dark:text-gray-200/80',
        content: 'bg-gray-50 dark:bg-gray-900/20',
        contentBorder: 'border-gray-200 dark:border-gray-800',
        contentIcon: 'text-gray-600 dark:text-gray-400',
        contentHeading: 'text-gray-900 dark:text-gray-100',
        contentBody: 'text-gray-800 dark:text-gray-200',
    },
    missed_payments: {
        background:
            'bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-950 dark:to-orange-950',
        title: 'text-amber-800 dark:text-amber-300',
        subtitle: 'text-amber-800/80 dark:text-amber-200/80',
        content: 'bg-amber-50/50 dark:bg-amber-950/20',
        contentBorder: 'border-amber-200 dark:border-amber-800',
        contentIcon: 'text-amber-600 dark:text-amber-400',
        contentHeading: 'text-amber-900 dark:text-amber-100',
        contentBody: 'text-amber-800 dark:text-amber-200',
    },
};

export const STALL_DRAWER_DEFAULT_THEME: StallDrawerTheme = {
    background:
        'bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800',
    title: 'text-gray-700',
    subtitle: 'text-gray-800/80',
    content: 'bg-gray-50 dark:bg-gray-900/20',
    contentBorder: 'border-gray-200 dark:border-gray-800',
    contentIcon: 'text-gray-600 dark:text-gray-400',
    contentHeading: 'text-gray-900 dark:text-gray-100',
    contentBody: 'text-gray-800 dark:text-gray-200',
};

export const STALL_DRAWER_SELECTED_THEME: StallDrawerTheme = {
    background:
        'bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-800',
    title: 'text-blue-700 dark:text-blue-300',
    subtitle: 'text-blue-800/80 dark:text-blue-200/80',
    content: 'bg-blue-50 dark:bg-blue-900/20',
    contentBorder: 'border-blue-200 dark:border-blue-800',
    contentIcon: 'text-blue-600 dark:text-blue-400',
    contentHeading: 'text-blue-900 dark:text-blue-100',
    contentBody: 'text-blue-800 dark:text-blue-200',
};

const STALL_DRAWER_VENDOR_ICONS: Record<string, string> = {
    available: '✓',
    occupied: '👤',
    reserved: '📋',
    maintenance: '🔧',
    selected: '✅',
};

export const STALL_DRAWER_EDIT_THEME: StallFormHeaderTheme = {
    background:
        'bg-gradient-to-r from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800',
    title: 'text-blue-700',
    subtitle: 'text-blue-800/80',
    borderClass: 'border-blue-300 dark:border-blue-800',
};

export const STALL_FORM_NOT_ASSIGNED_THEME: StallFormStatusTheme = {
    label: 'Not Assigned',
    colorClass: 'bg-gray-500 text-white',
    background: STALL_DRAWER_DEFAULT_THEME.background,
    borderClass: 'border-gray-300 dark:border-gray-800',
    title: 'text-gray-900 dark:text-white',
    subtitle: 'text-gray-700 dark:text-gray-300',
    hoverCloseClass: 'hover:bg-gray-300 dark:hover:bg-gray-700',
    pingClass: 'bg-gray-400',
};

export const STALL_FORM_STATUS_THEMES: Record<string, StallFormStatusTheme> = {
    occupied: {
        label: 'Occupied',
        colorClass: 'bg-red-500 text-white',
        background: STALL_DRAWER_STATUS_THEMES.occupied.background,
        borderClass: 'border-red-300 dark:border-red-800',
        title: STALL_DRAWER_STATUS_THEMES.occupied.title,
        subtitle: STALL_DRAWER_STATUS_THEMES.occupied.subtitle,
        hoverCloseClass: 'hover:bg-red-300 dark:hover:bg-red-700',
        pingClass: 'bg-red-400',
    },
    reserved: {
        label: 'Reserved',
        colorClass: 'bg-yellow-500 text-white',
        background: STALL_DRAWER_STATUS_THEMES.reserved.background,
        borderClass: 'border-yellow-300 dark:border-yellow-800',
        title: STALL_DRAWER_STATUS_THEMES.reserved.title,
        subtitle: STALL_DRAWER_STATUS_THEMES.reserved.subtitle,
        hoverCloseClass: 'hover:bg-yellow-300 dark:hover:bg-yellow-700',
        pingClass: 'bg-yellow-400',
    },
    available: {
        label: 'Available',
        colorClass: 'bg-green-500 text-white',
        background: STALL_DRAWER_STATUS_THEMES.available.background,
        borderClass: 'border-green-300 dark:border-green-800',
        title: STALL_DRAWER_STATUS_THEMES.available.title,
        subtitle: STALL_DRAWER_STATUS_THEMES.available.subtitle,
        hoverCloseClass: 'hover:bg-green-300 dark:hover:bg-green-700',
        pingClass: 'bg-green-400',
    },
};

/**
 * Vendor account status badge classes for stall drawer and vendor UI
 */
export const VENDOR_ACCOUNT_STATUS_BADGE_CLASSES: Record<string, string> = {
    active: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-800',
    inactive:
        'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700',
};

export const VENDOR_ACCOUNT_STATUS_DEFAULT_BADGE_CLASS =
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';

// ============================================================================
// Payment Status Colors
// ============================================================================

/**
 * Payment status color mappings
 */
export const PAYMENT_STATUS_COLORS: Record<string, StatusColor> = {
    advance: {
        bg: 'bg-indigo-100 dark:bg-indigo-950/40',
        text: 'text-indigo-800 dark:text-indigo-300',
        border: 'border-indigo-500',
        hex: '#6366f1',
    },
    completed: {
        bg: 'bg-green-100 dark:bg-green-900/20',
        text: 'text-green-800 dark:text-green-400',
        border: 'border-green-500',
        hex: '#22c55e',
    },
    partial: {
        bg: 'bg-orange-100 dark:bg-orange-900/20',
        text: 'text-orange-800 dark:text-orange-400',
        border: 'border-orange-500',
        hex: '#f97316',
    },
    overdue: {
        bg: 'bg-red-100 dark:bg-red-900/20',
        text: 'text-red-800 dark:text-red-400',
        border: 'border-red-500',
        hex: '#ef4444',
    },
    pending: {
        bg: 'bg-yellow-100 dark:bg-yellow-900/20',
        text: 'text-yellow-800 dark:text-yellow-400',
        border: 'border-yellow-500',
        hex: '#eab308',
    },
    upcoming: {
        bg: 'bg-sky-100 dark:bg-sky-950/40',
        text: 'text-sky-800 dark:text-sky-300',
        border: 'border-sky-500',
        hex: '#0ea5e9',
    },
    due_soon: {
        bg: 'bg-amber-100 dark:bg-amber-950/40',
        text: 'text-amber-800 dark:text-amber-300',
        border: 'border-amber-500',
        hex: '#f59e0b',
    },
    voided: {
        bg: 'bg-rose-100 dark:bg-rose-900/20',
        text: 'text-rose-800 dark:text-rose-400',
        border: 'border-rose-500',
        hex: '#f43f5e',
    },
};

// ============================================================================
// Rental Application Status Colors
// ============================================================================

/**
 * Rental application status color mappings
 */
export const APPLICATION_STATUS_COLORS: Record<string, StatusColor> = {
    pending: {
        bg: 'bg-amber-100 dark:bg-amber-900/20',
        text: 'text-amber-800 dark:text-amber-400',
        border: 'border-amber-500',
        hex: '#eab308',
    },
    approved: {
        bg: 'bg-emerald-100 dark:bg-emerald-900/20',
        text: 'text-emerald-800 dark:text-emerald-400',
        border: 'border-emerald-500',
        hex: '#22c55e',
    },
    rejected: {
        bg: 'bg-red-100 dark:bg-red-900/20',
        text: 'text-red-800 dark:text-red-400',
        border: 'border-red-500',
        hex: '#ef4444',
    },
    cancelled: {
        bg: 'bg-red-100 dark:bg-red-900/20',
        text: 'text-red-800 dark:text-red-400',
        border: 'border-red-500',
        hex: '#ef4444',
    },
    canceled: {
        bg: 'bg-red-100 dark:bg-red-900/20',
        text: 'text-red-800 dark:text-red-400',
        border: 'border-red-500',
        hex: '#ef4444',
    },
    under_review: {
        bg: 'bg-blue-100 dark:bg-blue-900/20',
        text: 'text-blue-800 dark:text-blue-400',
        border: 'border-blue-500',
        hex: '#3b82f6',
    },
};

// ============================================================================
// User Role Colors
// ============================================================================

/**
 * User role color mappings for avatars, badges, and identification
 */
export const ROLE_COLORS: Record<string, StatusColor> = {
    head: {
        bg: 'bg-purple-500',
        text: 'text-purple-700 dark:text-purple-400',
        border: 'border-purple-500',
        hex: '#a855f7',
    },
    market_supervisor: {
        bg: 'bg-blue-500',
        text: 'text-blue-700 dark:text-blue-400',
        border: 'border-blue-500',
        hex: '#3b82f6',
    },
    revenue_clerk: {
        bg: 'bg-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-400',
        border: 'border-emerald-500',
        hex: '#10b981',
    },
    vendor: {
        bg: 'bg-amber-500',
        text: 'text-amber-700 dark:text-amber-400',
        border: 'border-amber-500',
        hex: '#f59e0b',
    },
};

// ============================================================================
// Chart Colors
// ============================================================================

/**
 * Chart colors for data visualization (matches Tailwind theme)
 */
export const CHART_COLORS: ChartColors = {
    1: 'oklch(0.646 0.222 41.116)',
    2: 'oklch(0.6 0.118 184.704)',
    3: 'oklch(0.398 0.07 227.392)',
    4: 'oklch(0.828 0.189 84.429)',
    5: 'oklch(0.769 0.188 70.08)',
};

/**
 * Dark mode chart colors
 */
export const CHART_COLORS_DARK: ChartColors = {
    1: 'oklch(0.488 0.243 264.376)',
    2: 'oklch(0.696 0.17 162.48)',
    3: 'oklch(0.769 0.188 70.08)',
    4: 'oklch(0.627 0.265 303.9)',
    5: 'oklch(0.645 0.246 16.439)',
};

// ============================================================================
// Neutral Colors
// ============================================================================

/**
 * Neutral color palette for backgrounds, text, borders
 */
export const NEUTRAL_COLORS = {
    /** White/lightest background */
    white: 'oklch(0.99 0.002 110)',
    /** Light gray for secondary backgrounds */
    gray50: 'oklch(0.985 0.003 110)',
    gray100: 'oklch(0.92 0.015 110)',
    gray200: 'oklch(0.85 0.02 110)',
    /** Default border color */
    gray300: 'oklch(0.75 0.03 110)',
    gray400: 'oklch(0.55 0.04 110)',
    /** Muted text */
    gray500: 'oklch(0.456 0 0)',
    gray600: 'oklch(0.35 0.02 110)',
    gray700: 'oklch(0.269 0 0)',
    /** Dark text */
    gray800: 'oklch(0.205 0 0)',
    /** Darkest/black */
    gray900: 'oklch(0.145 0 0)',
};

// ============================================================================
// Semantic Colors
// ============================================================================

/**
 * Semantic color mappings for consistent UI feedback
 */
export const SEMANTIC_COLORS = {
    /** Success/positive state */
    success: {
        bg: 'bg-green-50 dark:bg-green-900/20',
        text: 'text-green-700 dark:text-green-400',
        border: 'border-green-500',
        hex: '#22c55e',
    },
    /** Warning/caution state */
    warning: {
        bg: 'bg-amber-50 dark:bg-amber-900/20',
        text: 'text-amber-700 dark:text-amber-400',
        border: 'border-amber-500',
        hex: '#f59e0b',
    },
    /** Error/destructive state */
    error: {
        bg: 'bg-red-50 dark:bg-red-900/20',
        text: 'text-red-700 dark:text-red-400',
        border: 'border-red-500',
        hex: '#ef4444',
    },
    /** Info/neutral state */
    info: {
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        text: 'text-blue-700 dark:text-blue-400',
        border: 'border-blue-500',
        hex: '#3b82f6',
    },
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get SVG stall colors for map rendering and indicators
 */
export function getStallSvgColors(status: string): StallSvgColors {
    return STALL_SVG_COLORS[status] ?? STALL_SVG_COLORS.available;
}

/**
 * Get stall status color object
 * @param status - Stall status (available, occupied, reserved, etc.)
 * @returns StatusColor object with Tailwind classes and HEX value
 */
export function getStallStatusColor(status: string): StatusColor {
    return STALL_STATUS_COLORS[status] || STALL_STATUS_COLORS.available;
}

/**
 * Normalize payment status strings to canonical PAYMENT_STATUS_COLORS keys
 */
export function normalizePaymentStatus(
    status: string | undefined | null,
): keyof typeof PAYMENT_STATUS_COLORS {
    if (!status) {
        return 'pending';
    }

    switch (status.toLowerCase()) {
        case 'advance':
            return 'advance';
        case 'upcoming':
            return 'upcoming';
        case 'due_soon':
            return 'due_soon';
        case 'completed':
        case 'paid':
        case 'active':
            return 'completed';
        case 'partial':
            return 'partial';
        case 'overdue':
            return 'overdue';
        case 'voided':
            return 'voided';
        case 'pending':
        case 'unpaid':
        default:
            return 'pending';
    }
}

/**
 * Get payment status color object
 * @param status - Payment status (completed, partial, overdue, pending, paid, unpaid, etc.)
 * @returns StatusColor object with Tailwind classes and HEX value
 */
export function getPaymentStatusColor(
    status: string | undefined | null,
): StatusColor {
    return (
        PAYMENT_STATUS_COLORS[normalizePaymentStatus(status)] ||
        PAYMENT_STATUS_COLORS.pending
    );
}

/**
 * Subtle row/card background classes based on payment status (PAYMENT_STATUS_COLORS families)
 */
export function getPaymentStatusRowClasses(
    status: string | undefined | null,
): string {
    switch (normalizePaymentStatus(status)) {
        case 'advance':
            return 'bg-indigo-50/60 dark:bg-indigo-900/15 border-indigo-200/60 dark:border-indigo-800/40 hover:bg-indigo-100/70 dark:hover:bg-indigo-900/25';
        case 'upcoming':
            return 'bg-sky-50/60 dark:bg-sky-900/15 border-sky-200/60 dark:border-sky-800/40 hover:bg-sky-100/70 dark:hover:bg-sky-900/25';
        case 'due_soon':
            return 'bg-amber-50/60 dark:bg-amber-900/15 border-amber-200/60 dark:border-amber-800/40 hover:bg-amber-100/70 dark:hover:bg-amber-900/25';
        case 'completed':
            return 'bg-green-50/60 dark:bg-green-900/15 border-green-200/60 dark:border-green-800/40 hover:bg-green-100/70 dark:hover:bg-green-900/25';
        case 'partial':
            return 'bg-orange-50/60 dark:bg-orange-900/15 border-orange-200/60 dark:border-orange-800/40 hover:bg-orange-100/70 dark:hover:bg-orange-900/25';
        case 'overdue':
            return 'bg-red-50/60 dark:bg-red-900/20 border-red-200/70 dark:border-red-800/40 hover:bg-red-100/70 dark:hover:bg-red-900/30';
        case 'voided':
            return 'bg-rose-50/60 dark:bg-rose-900/20 border-rose-200/70 dark:border-rose-800/40 hover:bg-rose-100/70 dark:hover:bg-rose-900/30';
        case 'pending':
        default:
            return 'bg-yellow-50/60 dark:bg-yellow-900/15 border-yellow-200/50 dark:border-yellow-800/40 hover:bg-yellow-100/60 dark:hover:bg-yellow-900/25';
    }
}

export interface PaymentStatusBannerTheme {
    bg: string;
    border: string;
}

/**
 * Get hero/banner background and border theme based on payment status
 */
export function getPaymentStatusBannerTheme(
    status: string | undefined | null,
): PaymentStatusBannerTheme {
    switch (normalizePaymentStatus(status)) {
        case 'advance':
            return {
                bg: 'bg-indigo-100/90 dark:bg-indigo-950/60',
                border: 'border-indigo-300 dark:border-indigo-700/80',
            };
        case 'upcoming':
            return {
                bg: 'bg-sky-100/90 dark:bg-sky-950/60',
                border: 'border-sky-300 dark:border-sky-700/80',
            };
        case 'due_soon':
            return {
                bg: 'bg-amber-100/90 dark:bg-amber-950/60',
                border: 'border-amber-300 dark:border-amber-700/80',
            };
        case 'completed':
            return {
                bg: 'bg-emerald-100/90 dark:bg-emerald-950/60',
                border: 'border-emerald-300 dark:border-emerald-700/80',
            };
        case 'partial':
            return {
                bg: 'bg-amber-100/90 dark:bg-amber-950/60',
                border: 'border-amber-300 dark:border-amber-700/80',
            };
        case 'overdue':
            return {
                bg: 'bg-rose-100/90 dark:bg-rose-950/60',
                border: 'border-rose-300 dark:border-rose-700/80',
            };
        case 'voided':
            return {
                bg: 'bg-rose-100/90 dark:bg-rose-950/60',
                border: 'border-rose-300 dark:border-rose-700/80',
            };
        case 'pending':
        default:
            return {
                bg: 'bg-yellow-100/90 dark:bg-yellow-950/60',
                border: 'border-yellow-300 dark:border-yellow-700/80',
            };
    }
}

/**
 * Get application status color object
 * @param status - Application status (pending, approved, rejected, under_review, cancelled)
 * @returns StatusColor object with Tailwind classes and HEX value
 */
export function getApplicationStatusColor(
    status: string | undefined | null,
): StatusColor {
    if (!status) return APPLICATION_STATUS_COLORS.pending;
    return (
        APPLICATION_STATUS_COLORS[status.toLowerCase()] ||
        APPLICATION_STATUS_COLORS.pending
    );
}

/**
 * Subtle row background classes based on rental application status
 */
export function getApplicationStatusRowClasses(
    status: string | undefined | null,
): string {
    switch (status?.toLowerCase()) {
        case 'approved':
            return 'bg-emerald-50/60 dark:bg-emerald-950/20 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/30';
        case 'rejected':
        case 'cancelled':
        case 'canceled':
            return 'bg-red-50/60 dark:bg-red-950/20 hover:bg-red-100/70 dark:hover:bg-red-900/30';
        case 'under_review':
            return 'bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-100/60 dark:hover:bg-blue-900/30';
        case 'pending':
        default:
            return 'bg-amber-50/40 dark:bg-amber-950/20 hover:bg-amber-100/50 dark:hover:bg-amber-900/30';
    }
}

/**
 * Card background classes based on rental application status for mobile cards
 */
export function getApplicationStatusCardClasses(
    status: string | undefined | null,
): string {
    switch (status?.toLowerCase()) {
        case 'approved':
            return 'border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20';
        case 'rejected':
        case 'cancelled':
        case 'canceled':
            return 'border border-red-200/80 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20';
        case 'under_review':
            return 'border border-blue-200/80 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20';
        case 'pending':
        default:
            return 'border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/30 dark:bg-amber-950/20';
    }
}

/**
 * Get user role color object
 * @param role - User role (head, market_supervisor, revenue_clerk, vendor)
 * @returns StatusColor object with Tailwind classes and HEX value
 */
export function getRoleColor(role: string): StatusColor {
    return ROLE_COLORS[role] || ROLE_COLORS.vendor;
}

/**
 * Get chart color by index (1-5)
 * @param index - Chart color index (1-5)
 * @param isDarkMode - Whether dark mode is active
 * @returns Color value
 */
export function getChartColor(index: number, isDarkMode = false): string {
    const colors = isDarkMode ? CHART_COLORS_DARK : CHART_COLORS;
    const key = Math.max(1, Math.min(5, index)) as keyof ChartColors;
    return colors[key];
}

/**
 * Get stall drawer theme classes for a given stall status
 */
export function getStallDrawerStatusTheme(status: string): StallDrawerTheme {
    return STALL_DRAWER_STATUS_THEMES[status] ?? STALL_DRAWER_DEFAULT_THEME;
}

/**
 * Get combined content panel classes for stall drawer status sections
 */
export function getStallDrawerContentPanelClasses(
    theme: StallDrawerTheme,
): string {
    return `p-4 rounded-lg border ${theme.content} ${theme.contentBorder}`;
}

/**
 * Get stall drawer theme with icon (vendor rental flow)
 */
export function getStallDrawerVendorTheme(
    status: string,
): StallDrawerVendorTheme {
    if (status === 'selected') {
        return {
            ...STALL_DRAWER_SELECTED_THEME,
            icon: STALL_DRAWER_VENDOR_ICONS.selected,
        };
    }

    const base = getStallDrawerStatusTheme(status);

    return {
        ...base,
        icon: STALL_DRAWER_VENDOR_ICONS[status] ?? 'ℹ️',
    };
}

/**
 * Get stall form status theme for DrawerForm labels and headers
 */
export function getStallFormStatusTheme(
    status: string,
    options?: { notAssigned?: boolean },
): StallFormStatusTheme {
    if (options?.notAssigned) {
        return STALL_FORM_NOT_ASSIGNED_THEME;
    }

    return (
        STALL_FORM_STATUS_THEMES[status] ?? STALL_FORM_STATUS_THEMES.available
    );
}

/**
 * Get stall form drawer header theme
 */
export function getStallFormHeaderTheme(
    editMode: boolean,
    formStatus: StallFormStatusTheme,
): StallFormHeaderTheme {
    if (editMode) {
        return STALL_DRAWER_EDIT_THEME;
    }

    return {
        background: formStatus.background,
        title: formStatus.title,
        subtitle: formStatus.subtitle,
        borderClass: formStatus.borderClass,
    };
}

/**
 * Get vendor account status badge classes
 */
export function getAccountStatusClasses(status?: string): string {
    if (!status) {
        return VENDOR_ACCOUNT_STATUS_DEFAULT_BADGE_CLASS;
    }

    return (
        VENDOR_ACCOUNT_STATUS_BADGE_CLASSES[status] ??
        VENDOR_ACCOUNT_STATUS_DEFAULT_BADGE_CLASS
    );
}

// ============================================================================
// Tailwind Class Helpers
// ============================================================================

/**
 * Predefined Tailwind color class combinations for quick access
 */
export const TAILWIND_COLOR_CLASSES = {
    /** Primary button styling */
    primaryButton: 'bg-primary text-primary-foreground hover:bg-primary/90',
    /** Secondary button styling */
    secondaryButton:
        'bg-secondary text-secondary-foreground hover:bg-secondary/90',
    /** Destructive button styling */
    destructiveButton: 'bg-destructive text-white hover:bg-destructive/90',
    /** Ghost button styling */
    ghostButton: 'hover:bg-accent hover:text-accent-foreground',
    /** Success badge */
    successBadge:
        'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    /** Warning badge */
    warningBadge:
        'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    /** Error badge */
    errorBadge: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    /** Info badge */
    infoBadge:
        'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
};

// Export default object with all colors for easy import
export default {
    brand: {
        primary: BRAND_PRIMARY,
        secondary: BRAND_SECONDARY,
        accent: BRAND_ACCENT,
        destructive: BRAND_DESTRUCTIVE,
    },
    stall: STALL_STATUS_COLORS,
    stallSvg: STALL_SVG_COLORS,
    stallDrawer: STALL_DRAWER_STATUS_THEMES,
    stallForm: STALL_FORM_STATUS_THEMES,
    vendorAccountStatus: VENDOR_ACCOUNT_STATUS_BADGE_CLASSES,
    payment: PAYMENT_STATUS_COLORS,
    application: APPLICATION_STATUS_COLORS,
    role: ROLE_COLORS,
    chart: CHART_COLORS,
    chartDark: CHART_COLORS_DARK,
    neutral: NEUTRAL_COLORS,
    semantic: SEMANTIC_COLORS,
    tailwind: TAILWIND_COLOR_CLASSES,
    getStallSvgColors,
    getStallStatusColor,
    getPaymentStatusColor,
    normalizePaymentStatus,
    getPaymentStatusRowClasses,
    getPaymentStatusBannerTheme,
    getApplicationStatusColor,
    getApplicationStatusRowClasses,
    getApplicationStatusCardClasses,
    getRoleColor,
    getChartColor,
    getStallDrawerStatusTheme,
    getStallDrawerContentPanelClasses,
    getStallDrawerVendorTheme,
    getStallFormStatusTheme,
    getStallFormHeaderTheme,
    getAccountStatusClasses,
};

// ============================================================================
// Payer Rating Colors & Config
// ============================================================================

export type PayerRating = 'good' | 'bad' | 'neutral';

export const ratingConfig: Record<
    PayerRating,
    { label: string; dot: string; text: string; bg: string }
> = {
    good: {
        label: 'Good Payer',
        dot: 'bg-emerald-400',
        text: 'text-emerald-800 dark:text-emerald-300',
        bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-700/40',
    },
    bad: {
        label: 'Bad Payer',
        dot: 'bg-red-400',
        text: 'text-red-800 dark:text-red-300',
        bg: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700/40',
    },
    neutral: {
        label: 'Neutral',
        dot: 'bg-amber-400',
        text: 'text-amber-800 dark:text-amber-300',
        bg: 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-700/40',
    },
};

export const payerCardBg: Record<PayerRating, string> = {
    good: 'bg-emerald-50/10 border-emerald-100/50 dark:bg-emerald-950/5 dark:border-emerald-900/30',
    bad: 'bg-red-50/10 border-red-100/50 dark:bg-red-950/5 dark:border-red-900/30',
    neutral:
        'bg-amber-50/5 border-amber-100/50 dark:bg-amber-950/2 dark:border-amber-900/20',
};

export const payerRowBg: Record<PayerRating, string> = {
    good: 'bg-emerald-50/70 hover:bg-emerald-100/80 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 transition-colors duration-150',
    bad: 'bg-red-50/70 hover:bg-red-100/80 dark:bg-red-950/30 dark:hover:bg-red-900/40 transition-colors duration-150',
    neutral:
        'bg-amber-50/50 hover:bg-amber-100/70 dark:bg-amber-950/15 dark:hover:bg-amber-900/30 transition-colors duration-150',
};

export const avatarRatingStyles: Record<PayerRating, string> = {
    good: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    bad: 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300',
    neutral:
        'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
};

export const medals = ['🥇', '🥈', '🥉'] as const;

// ============================================================================
// Summary Action Card Themes
// ============================================================================

export interface SummaryCardTheme {
    bgColor: string;
    borderColor: string;
    activeBorder: string;
    textColor: string;
    iconColor: string;
    activeBadge: string;
}

export const SUMMARY_CARD_THEMES: Record<string, SummaryCardTheme> = {
    blue: {
        bgColor:
            'bg-blue-50/80 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50',
        borderColor: 'border-blue-200 dark:border-blue-800/60',
        activeBorder:
            'border-blue-600 ring-2 ring-blue-500/30 dark:border-blue-400',
        textColor: 'text-blue-700 dark:text-blue-300',
        iconColor: 'text-blue-700 dark:text-blue-300',
        activeBadge:
            'bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:text-white shadow-xs',
    },
    amber: {
        bgColor:
            'bg-amber-50/80 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50',
        borderColor: 'border-amber-200 dark:border-amber-800/60',
        activeBorder:
            'border-amber-600 ring-2 ring-amber-500/30 dark:border-amber-400',
        textColor: 'text-amber-700 dark:text-amber-300',
        iconColor: 'text-amber-700 dark:text-amber-300',
        activeBadge:
            'bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:text-white shadow-xs',
    },
    emerald: {
        bgColor:
            'bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50',
        borderColor: 'border-emerald-200 dark:border-emerald-800/60',
        activeBorder:
            'border-emerald-600 ring-2 ring-emerald-500/30 dark:border-emerald-400',
        textColor: 'text-emerald-700 dark:text-emerald-300',
        iconColor: 'text-emerald-700 dark:text-emerald-300',
        activeBadge:
            'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:text-white shadow-xs',
    },
    rose: {
        bgColor:
            'bg-rose-50/80 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50',
        borderColor: 'border-rose-200 dark:border-rose-800/60',
        activeBorder:
            'border-rose-600 ring-2 ring-rose-500/30 dark:border-rose-400',
        textColor: 'text-rose-700 dark:text-rose-300',
        iconColor: 'text-rose-700 dark:text-rose-300',
        activeBadge:
            'bg-rose-600 text-white border-rose-600 dark:bg-rose-500 dark:text-white shadow-xs',
    },
    indigo: {
        bgColor:
            'bg-indigo-50/80 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50',
        borderColor: 'border-indigo-200 dark:border-indigo-800/60',
        activeBorder:
            'border-indigo-600 ring-2 ring-indigo-500/30 dark:border-indigo-400',
        textColor: 'text-indigo-700 dark:text-indigo-300',
        iconColor: 'text-indigo-700 dark:text-indigo-300',
        activeBadge:
            'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:text-white shadow-xs',
    },
};


