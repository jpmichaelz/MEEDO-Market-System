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

        // Find the latest recorded payment with an or_number
        $latestPayment = RentalPayment::query()
            ->whereNotNull('or_number')
            ->where('or_number', '!=', '')
            ->where('status', '!=', 'voided')
            ->orderByDesc('payment_id')
            ->first();

        if (! $latestPayment || empty($latestPayment->or_number)) {
            return self::DEFAULT_STARTING_OR;
        }

        return self::incrementOrString($latestPayment->or_number);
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
