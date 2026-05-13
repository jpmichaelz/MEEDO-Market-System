/**
 * Safe string utility functions for defensive programming
 */

/**
 * Safely trims a string, handling undefined, null, and non-string values
 * @param value - The value to trim
 * @returns The trimmed string or empty string if value is null/undefined
 */
export function safeTrim(value: string | undefined | null): string {
    if (value == null) return '';
    if (typeof value !== 'string') return String(value).trim();
    return value.trim();
}

/**
 * Safely formats establishment name by replacing underscores with spaces
 * @param establishment - The establishment name
 * @returns Formatted establishment name or empty string if null/undefined
 */
export function formatEstablishment(establishment: string | undefined | null): string {
    const trimmed = safeTrim(establishment);
    return trimmed.replace(/_/g, ' ');
}

/**
 * Checks if a string value is empty or whitespace only
 * @param value - The value to check
 * @returns True if value is empty or whitespace only
 */
export function isEmpty(value: string | undefined | null): boolean {
    return safeTrim(value) === '';
}

/**
 * Checks if a string value has content (not empty or whitespace only)
 * @param value - The value to check
 * @returns True if value has content
 */
export function hasContent(value: string | undefined | null): boolean {
    return !isEmpty(value);
}
