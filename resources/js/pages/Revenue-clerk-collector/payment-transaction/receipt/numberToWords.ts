/**
 * Helper to convert numbers to Philippine Peso words.
 * Example: 5250.50 -> "FIVE THOUSAND TWO HUNDRED FIFTY PESOS & 50/100 ONLY"
 * Example: 5000 -> "FIVE THOUSAND PESOS ONLY"
 */

const UNITS: Record<number, string> = {
    0: '',
    1: 'ONE',
    2: 'TWO',
    3: 'THREE',
    4: 'FOUR',
    5: 'FIVE',
    6: 'SIX',
    7: 'SEVEN',
    8: 'EIGHT',
    9: 'NINE',
    10: 'TEN',
    11: 'ELEVEN',
    12: 'TWELVE',
    13: 'THIRTEEN',
    14: 'FOURTEEN',
    15: 'FIFTEEN',
    16: 'SIXTEEN',
    17: 'SEVENTEEN',
    18: 'EIGHTEEN',
    19: 'NINETEEN',
};

const TENS: Record<number, string> = {
    2: 'TWENTY',
    3: 'THIRTY',
    4: 'FORTY',
    5: 'FIFTY',
    6: 'SIXTY',
    7: 'SEVENTY',
    8: 'EIGHTY',
    9: 'NINETY',
};

const SCALES: { value: number; name: string }[] = [
    { value: 1000000000, name: 'BILLION' },
    { value: 1000000, name: 'MILLION' },
    { value: 1000, name: 'THOUSAND' },
    { value: 100, name: 'HUNDRED' },
];

function convertInteger(number: number): string {
    if (number === 0) return '';
    if (number < 20) return UNITS[number];
    if (number < 100) {
        const ten = Math.floor(number / 10);
        const unit = number % 10;
        return `${TENS[ten]} ${UNITS[unit]}`.trim();
    }

    for (const scale of SCALES) {
        if (number >= scale.value) {
            const count = Math.floor(number / scale.value);
            const remainder = number % scale.value;
            const rest = remainder > 0 ? ` ${convertInteger(remainder)}` : '';
            return `${convertInteger(count)} ${scale.name}${rest}`.trim();
        }
    }

    return '';
}

export function numberToWords(
    amount: number | string | null | undefined,
): string {
    const num = typeof amount === 'string' ? parseFloat(amount) : (amount ?? 0);
    if (isNaN(num) || num <= 0) return 'ZERO PESOS ONLY';

    const pesos = Math.floor(num);
    const centavos = Math.round((num - pesos) * 100);

    let words = convertInteger(pesos);
    words += pesos === 1 ? ' PESO' : ' PESOS';

    if (centavos > 0) {
        words += ` & ${centavos.toString().padStart(2, '0')}/100`;
    }

    return `${words.trim()} ONLY`;
}
