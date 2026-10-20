<?php

namespace App\Observers\Logs;

use App\Models\ActivityLog;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\ActivityLogger;
use Carbon\CarbonInterface;

class RevenueClerkCollectorLogObserver
{
    public static function recordedRentalPayment(
        StallRental $stallRental,
        RentalPayment $payment,
        float $amount,
        ?User $recordedBy = null
    ): ActivityLog {
        $stallNumber = $stallRental->stall?->stall_number ?? 'Unknown';
        $rentalReference = 'RNT-'.str_pad((string) $stallRental->rental_id, 6, '0', STR_PAD_LEFT);
        $formattedAmount = number_format($amount, 2);
        $recorder = $recordedBy ?? auth()->user();
        $recorderName = $recorder?->username ?? 'Unknown';

        $description = "Recorded rental payment of ₱{$formattedAmount} for stall {$stallNumber} ({$rentalReference}) by {$recorderName}";

        if ($payment->payment_tracking_number) {
            $description .= " — ref: {$payment->payment_tracking_number}";
        }

        return ActivityLogger::created(
            modelClass: RentalPayment::class,
            modelId: $payment->payment_id,
            description: $description,
            user: $recordedBy
        );
    }

    public static function cancelledRentalPayment(
        StallRental $stallRental,
        RentalPayment $payment,
        string $reason,
        ?User $voidedBy = null
    ): ActivityLog {
        $stallNumber = $stallRental->stall?->stall_number ?? 'Unknown';
        $vendorName = self::vendorName($stallRental->vendor);
        $cleanOrNumber = ! empty($payment->or_number) ? preg_replace('/-VOID.*$/', '', $payment->or_number) : 'N/A';
        $formattedAmount = number_format((float) $payment->amount, 2);
        $voider = $voidedBy ?? auth()->user();
        $voiderName = $voider?->username ?? 'Unknown';

        $description = "Voided OR #{$cleanOrNumber} — ₱{$formattedAmount} payment of vendor {$vendorName} (Stall {$stallNumber}) — Reason: {$reason} — by {$voiderName}";

        if ($payment->payment_tracking_number) {
            $description .= " — ref: {$payment->payment_tracking_number}";
        }

        return ActivityLogger::custom([
            'action' => 'void',
            'subject_type' => RentalPayment::class,
            'subject_id' => $payment->payment_id,
            'description' => $description,
            'user' => $voidedBy,
        ]);
    }

    public static function updatedStallRentalBalance(StallRental $stallRental): ?string
    {
        return self::describeStallRentalUpdate($stallRental);
    }

    public static function describeStallRentalCreate(StallRental $stallRental): string
    {
        $stallRental->loadMissing('stall', 'vendor');
        $label = self::stallRentalLabel($stallRental);
        $vendorName = self::vendorName($stallRental->vendor);

        return "Created stall rental for {$label} — vendor {$vendorName}";
    }

    public static function describeStallRentalUpdate(StallRental $stallRental): ?string
    {
        $stallRental->loadMissing('stall', 'vendor');

        $changedFields = array_values(array_diff(
            array_keys($stallRental->getDirty()),
            ['updated_at']
        ));

        if ($changedFields === []) {
            return null;
        }

        if (self::isPaymentSyncUpdate($changedFields)) {
            return null;
        }

        $label = self::stallRentalLabel($stallRental);
        $vendorName = self::vendorName($stallRental->vendor);

        if (
            in_array('rental_status', $changedFields, true)
            && $stallRental->rental_status === 'active'
        ) {
            return "Activated stall rental for {$label} — vendor {$vendorName}";
        }

        if (
            in_array('rental_status', $changedFields, true)
            && $stallRental->rental_status === 'terminated'
        ) {
            return "Terminated stall rental for {$label} — vendor {$vendorName}";
        }

        $details = self::formatChangedFieldDetails($stallRental, $changedFields);

        if ($details === []) {
            return "Updated stall rental for {$label} — vendor {$vendorName}";
        }

        return 'Updated stall rental for '.$label.' — '.implode(', ', $details);
    }

    public static function describeStallRentalDelete(StallRental $stallRental): string
    {
        $stallRental->loadMissing('stall', 'vendor');
        $label = self::stallRentalLabel($stallRental);
        $vendorName = self::vendorName($stallRental->vendor);

        return "Deleted stall rental for {$label} — vendor {$vendorName}";
    }

    /**
     * @param  list<string>  $changedFields
     */
    private static function isPaymentSyncUpdate(array $changedFields): bool
    {
        $paymentSyncFields = ['current_balance', 'payment_status'];

        return collect($changedFields)->every(
            fn (string $field) => in_array($field, $paymentSyncFields, true)
        );
    }

    /**
     * @param  list<string>  $changedFields
     * @return list<string>
     */
    private static function formatChangedFieldDetails(StallRental $stallRental, array $changedFields): array
    {
        $details = [];

        foreach ($changedFields as $field) {
            if ($field === 'rental_status') {
                continue;
            }

            $detail = match ($field) {
                'current_balance' => self::formatBalanceChange($stallRental),
                'payment_status' => self::formatStatusChange($stallRental, 'payment status'),
                'monthly_rent' => self::formatAmountChange($stallRental, 'monthly rent'),
                'total_amount' => self::formatAmountChange($stallRental, 'total amount'),
                'start_date', 'end_date', 'occupancy_start_date' => self::formatDateChange($stallRental, $field),
                default => self::formatGenericChange($stallRental, $field),
            };

            if ($detail !== null) {
                $details[] = $detail;
            }
        }

        return $details;
    }

    private static function formatBalanceChange(StallRental $stallRental): string
    {
        $old = number_format((float) $stallRental->getOriginal('current_balance'), 2);
        $new = number_format((float) $stallRental->current_balance, 2);

        return "outstanding balance updated from ₱{$old} to ₱{$new}";
    }

    private static function formatAmountChange(StallRental $stallRental, string $label): string
    {
        $field = str_replace(' ', '_', $label);
        $value = number_format((float) $stallRental->{$field}, 2);

        return "{$label} set to ₱{$value}";
    }

    private static function formatStatusChange(StallRental $stallRental, string $label): string
    {
        $field = str_replace(' ', '_', $label);
        $old = $stallRental->getOriginal($field) ?? 'unknown';
        $new = $stallRental->{$field} ?? 'unknown';

        return "{$label} changed from {$old} to {$new}";
    }

    private static function formatDateChange(StallRental $stallRental, string $field): string
    {
        $label = str_replace('_', ' ', $field);

        return "{$label} set to ".self::formatDateValue($stallRental->{$field});
    }

    private static function formatDateValue(mixed $value): string
    {
        if ($value === null) {
            return 'not set';
        }

        if ($value instanceof CarbonInterface) {
            return $value->format('M j, Y');
        }

        return (string) $value;
    }

    private static function formatGenericChange(StallRental $stallRental, string $field): ?string
    {
        $label = str_replace('_', ' ', $field);
        $old = $stallRental->getOriginal($field);
        $new = $stallRental->{$field};

        if ($old === null && $new === null) {
            return null;
        }

        if ($old === null) {
            return "{$label} set to {$new}";
        }

        return "{$label} changed from {$old} to {$new}";
    }

    private static function stallRentalLabel(StallRental $stallRental): string
    {
        $reference = 'RNT-'.str_pad((string) $stallRental->rental_id, 6, '0', STR_PAD_LEFT);
        $stallNumber = $stallRental->stall?->stall_number ?? 'Unknown';

        return "stall {$stallNumber} ({$reference})";
    }

    private static function vendorName(?Vendor $vendor): string
    {
        if (! $vendor) {
            return 'Unknown vendor';
        }

        return trim("{$vendor->first_name} {$vendor->last_name}") ?: 'Unknown vendor';
    }
}
