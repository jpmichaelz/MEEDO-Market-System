<?php

namespace App\Services;

class NumberToWordsService
{
    private static array $units = [
        0 => '',
        1 => 'ONE',
        2 => 'TWO',
        3 => 'THREE',
        4 => 'FOUR',
        5 => 'FIVE',
        6 => 'SIX',
        7 => 'SEVEN',
        8 => 'EIGHT',
        9 => 'NINE',
        10 => 'TEN',
        11 => 'ELEVEN',
        12 => 'TWELVE',
        13 => 'THIRTEEN',
        14 => 'FOURTEEN',
        15 => 'FIFTEEN',
        16 => 'SIXTEEN',
        17 => 'SEVENTEEN',
        18 => 'EIGHTEEN',
        19 => 'NINETEEN',
    ];

    private static array $tens = [
        2 => 'TWENTY',
        3 => 'THIRTY',
        4 => 'FORTY',
        5 => 'FIFTY',
        6 => 'SIXTY',
        7 => 'SEVENTY',
        8 => 'EIGHTY',
        9 => 'NINETY',
    ];

    private static array $scales = [
        1000000000 => 'BILLION',
        1000000 => 'MILLION',
        1000 => 'THOUSAND',
        100 => 'HUNDRED',
    ];

    /**
     * Convert a numeric amount into Philippine Peso words.
     * Example: 5250.50 => "FIVE THOUSAND TWO HUNDRED FIFTY PESOS & 50/100 ONLY"
     * Example: 5000.00 => "FIVE THOUSAND PESOS ONLY"
     */
    public static function convert(float|int|string $amount): string
    {
        $amount = (float) $amount;
        if ($amount <= 0) {
            return 'ZERO PESOS ONLY';
        }

        $pesos = (int) floor($amount);
        $centavos = (int) round(($amount - $pesos) * 100);

        $words = self::numberToWords($pesos);
        $words .= ($pesos === 1) ? ' PESO' : ' PESOS';

        if ($centavos > 0) {
            $words .= sprintf(' & %02d/100', $centavos);
        }

        return trim($words).' ONLY';
    }

    private static function numberToWords(int $number): string
    {
        if ($number === 0) {
            return '';
        }

        if ($number < 20) {
            return self::$units[$number];
        }

        if ($number < 100) {
            $ten = (int) floor($number / 10);
            $unit = $number % 10;

            return trim(self::$tens[$ten].' '.self::$units[$unit]);
        }

        foreach (self::$scales as $value => $name) {
            if ($number >= $value) {
                $count = (int) floor($number / $value);
                $remainder = $number % $value;

                $result = self::numberToWords($count).' '.$name;
                if ($remainder > 0) {
                    $result .= ' '.self::numberToWords($remainder);
                }

                return trim($result);
            }
        }

        return '';
    }
}
