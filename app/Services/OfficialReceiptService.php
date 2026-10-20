<?php

namespace App\Services;

use App\Models\RentalPayment;

class OfficialReceiptService
{
    /**
     * Default starting Official Receipt number if none exist in the system.
     */
    public const DEFAULT_STARTING_OR = '5019981 B';

    /**
     * Compute the next sequential Official Receipt number.
     * Examples:
     * - "5019981 B" -> "5019982 B"
     * - "5019999 B" -> "5020000 B"
     * - "0000100"   -> "0000101"
     */
    public static function getNextOrNumber(?string $customBase = null): string
    {
        if (! empty($customBase)) {
            return self::incrementOrString($customBase);
        }

        // Find the highest existing standard Accountable Form 51 OR number (including voided to prevent reuse)
        $payments = RentalPayment::query()
            ->whereNotNull('or_number')
            ->where('or_number', '!=', '')
            ->get();

        $maxNum = 0;
        $maxOr = null;

        foreach ($payments as $payment) {
            $trimmed = trim((string) $payment->or_number);
            // Strip -VOID suffix to determine the original sequence number
            $baseOr = preg_replace('/-VOID.*$/i', '', $trimmed);

            // Skip test prefixes like OR-DEP- or DEP- or RNT-
            if (str_starts_with($baseOr, 'OR-DEP-') || str_starts_with($baseOr, 'DEP-') || str_starts_with($baseOr, 'RNT-')) {
                continue;
            }

            if (preg_match('/^(\d+)(\s*[A-Za-z]+)?$/', $baseOr, $matches)) {
                $num = (int) $matches[1];
                if ($num > $maxNum) {
                    $maxNum = $num;
                    $maxOr = $baseOr;
                }
            }
        }

        if (! $maxOr) {
            return self::DEFAULT_STARTING_OR;
        }

        return self::incrementOrString($maxOr);
    }

    /**
     * Increment an OR string preserving padding and letter suffixes.
     */
    public static function incrementOrString(string $orNumber): string
    {
        $trimmed = trim($orNumber);

        // Pattern matching: number part + optional space + optional letter suffix
        // e.g. "5019981 B", "5019981B", "5019981", "OR-0001234 B"
        if (preg_match('/^(.*?)(\d+)(\s*[A-Za-z]*)$/', $trimmed, $matches)) {
            $prefix = $matches[1];
            $digits = $matches[2];
            $suffix = $matches[3];

            $digitLength = strlen($digits);
            $incrementedNum = (int) $digits + 1;
            $newDigits = str_pad((string) $incrementedNum, $digitLength, '0', STR_PAD_LEFT);

            return $prefix.$newDigits.$suffix;
        }

        // Fallback: append next index
        return $trimmed.'-1';
    }

    /**
     * Check if an OR number has already been issued to an active (non-voided) transaction.
     */
    public static function isOrNumberTaken(string $orNumber, ?int $excludePaymentId = null): bool
    {
        $trimmed = trim($orNumber);
        if (empty($trimmed)) {
            return false;
        }

        $query = RentalPayment::query()
            ->where('or_number', $trimmed)
            ->where('status', '!=', 'voided');

        if ($excludePaymentId !== null) {
            $query->where('payment_id', '!=', $excludePaymentId);
        }

        return $query->exists();
    }
}
