/**
 * Format a numeric amount or string into Philippine Peso (₱).
 * e.g. 1500 -> '₱1,500.00'
 */
export function formatPHP(
    amount: number | string | null | undefined,
    options?: { showDecimals?: boolean },
): string {
    if (amount === null || amount === undefined || amount === '') {
        return '₱0.00';
    }

    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num)) {
        return '₱0.00';
    }

    const showDecimals = options?.showDecimals ?? true;

    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: showDecimals ? 2 : 0,
        maximumFractionDigits: showDecimals ? 2 : 0,
    }).format(num);
}

/**
 * Formats annual gross income strings or numbers into user-friendly Philippine Peso text.
 * Handles predefined range keys as well as raw numeric values.
 *
 * Examples:
 * - 'below_200k' -> 'Below ₱200,000'
 * - '200k_400k'  -> '₱200,000 - ₱400,000'
 * - 'above_400k' -> '₱400,000 and Above'
 * - 50000        -> '₱50,000.00'
 * - '50000.00'   -> '₱50,000.00'
 */
export function formatAnnualGrossIncome(
    income: string | number | null | undefined,
): string {
    if (!income) return 'N/A';

    const str = String(income).trim();

    if (str === 'below_200k') return 'Below ₱200,000';
    if (str === '200k_400k') return '₱200,000 - ₱400,000';
    if (str === 'above_400k') return '₱400,000 and Above';

    // If it already has a currency symbol
    if (str.startsWith('₱')) return str;

    const num = parseFloat(str);
    if (!isNaN(num)) {
        return formatPHP(num);
    }

    return str;
}
