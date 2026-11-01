<?php

namespace App\Actions;

use App\Enums\RentalPaymentStatus;
use App\Models\PaymentAllocation;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Models\User;
use App\Notifications\PaymentReceivedNotification;
use App\Observers\Logs\RevenueClerkCollectorLogObserver;
use App\Services\NavigationBadgeService;
use App\Services\NotificationService;
use App\Services\OfficialReceiptService;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class RecordRentalPayment
{
    /** Advance (future-month) payment created by the last execute() call, if the payment was split. */
    public ?RentalPayment $advancePayment = null;

    /**
     * Record a rental payment (full, partial, or advance) and apply to bills.
     *
     * @param  RentalBill|null  $targetBill  Optional specific bill to apply payment to
     */
    public function execute(
        StallRental $stallRental,
        float $amount,
        ?User $recordedBy = null,
        ?RentalBill $targetBill = null,
        ?string $notes = null,
        ?string $paymentTrackingNumber = null,
        ?string $paymentMethod = null,
        ?string $paymentDate = null,
        ?string $idempotencyKey = null,
        ?string $orNumber = null,
        ?string $advanceOrNumber = null
    ): RentalPayment {
        return DB::transaction(function () use (
            $stallRental,
            $amount,
            $recordedBy,
            $targetBill,
            $notes,
            $paymentTrackingNumber,
            $paymentMethod,
            $paymentDate,
            $idempotencyKey,
            $orNumber,
            $advanceOrNumber
        ) {
            // Concurrency Lock: Pessimistically lock the tenancy row to prevent double-click race conditions
            $lockedRental = StallRental::where('rental_id', $stallRental->rental_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedRental->rental_status !== 'active') {
                throw new \Exception("Monthly rental payments can only be recorded for active tenancies. Current status: {$lockedRental->rental_status}");
            }

            // Idempotency Guard: If the same unique transaction token was already processed, reject duplicate
            if (! empty($idempotencyKey)) {
                $existingPayment = RentalPayment::where('idempotency_key', $idempotencyKey)->first();
                if ($existingPayment) {
                    throw new \Exception('This payment has already been processed.');
                }
            }

            // Resolve OR Number
            $effectiveOrNumber = ! empty($orNumber) ? trim($orNumber) : OfficialReceiptService::getNextOrNumber();

            // Validate OR Number uniqueness (ignoring voided/cancelled payments)
            if (RentalPayment::where('or_number', $effectiveOrNumber)->where('status', '!=', 'voided')->exists()) {
                throw new \Exception("Official Receipt Number '{$effectiveOrNumber}' has already been issued.");
            }

            $billsToPay = $this->resolveBillsToPay($lockedRental, $targetBill);

            $totalOutstanding = (float) $billsToPay->sum(fn (RentalBill $bill) => $bill->calculateRemainingBalance());

            // If payment exceeds current outstanding bills, auto-generate advance monthly bills
            if ($amount > $totalOutstanding && ! $targetBill) {
                $advanceBills = $this->generateAdvanceBillsForPayment(
                    $lockedRental,
                    $amount - $totalOutstanding,
                    $billsToPay
                );

                $billsToPay = $billsToPay->concat($advanceBills);
            } elseif ($targetBill && $amount > $totalOutstanding) {
                $formattedAmount = number_format($amount, 2);
                $formattedTotal = number_format($totalOutstanding, 2);
                throw new \Exception("Payment amount ₱{$formattedAmount} exceeds the total outstanding balance of ₱{$formattedTotal}. Please enter the correct amount.");
            }

            if ($billsToPay->isEmpty()) {
                $stallNumber = $lockedRental->stall?->stall_number;
                $stallRef = $stallNumber ? "for Stall {$stallNumber}" : 'for this stall';
                throw new \Exception("Rent is already fully paid {$stallRef} for this month with no outstanding balance due.");
            }

            // Plan allocation oldest-first, then split by month: overdue + current month = OR #1, future months = advance OR #2
            $advanceCutoff = now()->endOfMonth();
            $plan = [];
            $tempRemaining = $amount;

            foreach ($billsToPay as $bill) {
                if ($tempRemaining <= 0) {
                    break;
                }

                $billRemaining = $bill->calculateRemainingBalance();
                $applied = min($tempRemaining, $billRemaining);
                $billMonth = Carbon::parse($bill->billing_month);

                $plan[] = [
                    'bill' => $bill,
                    'applied' => $applied,
                    'full' => $tempRemaining >= $billRemaining,
                    'label' => $billMonth->format('M Y'),
                    'advance' => $billMonth->gt($advanceCutoff),
                ];
                $tempRemaining -= $applied;
            }

            $groups = array_values(array_filter([
                collect($plan)->where('advance', false)->values(),
                collect($plan)->where('advance', true)->values(),
            ], fn (Collection $group) => $group->isNotEmpty()));

            // Resolve OR per group: first group uses the clerk's OR #1, a second (advance) group uses OR #2
            $orNumbers = [$effectiveOrNumber];
            if (count($groups) === 2) {
                $advanceOr = ! empty($advanceOrNumber) ? trim($advanceOrNumber) : OfficialReceiptService::incrementOrString($effectiveOrNumber);

                if ($advanceOr === $effectiveOrNumber) {
                    throw new \Exception('The advance Official Receipt number must be different from the first OR number.');
                }
                if (OfficialReceiptService::isOrNumberTaken($advanceOr)) {
                    throw new \Exception("Official Receipt Number '{$advanceOr}' has already been issued.");
                }
                $orNumbers[] = $advanceOr;
            }

            $payment = null;
            $this->advancePayment = null;

            foreach ($groups as $index => $group) {
                $groupAmount = (float) $group->sum('applied');
                $groupOr = $orNumbers[$index];

                $breakdownSummary = $group->map(fn (array $row) => $row['full']
                    ? "{$row['label']} (Full ₱".number_format($row['applied'], 2).')'
                    : "{$row['label']} (Partial ₱".number_format($row['applied'], 2).')'
                )->implode(', ');
                $enrichedNotes = $notes ? "{$notes} | Covers: {$breakdownSummary}" : "Covers: {$breakdownSummary}";

                $groupPayment = RentalPayment::create([
                    'rental_id' => $lockedRental->rental_id,
                    'bill_id' => $group->first()['bill']->bill_id,
                    'payment_type' => 'monthly_rental',
                    'amount' => $groupAmount,
                    'payment_date' => $paymentDate ?? now()->toDateString(),
                    'payment_method' => $paymentMethod ?? 'cash',
                    'payment_tracking_number' => $paymentTrackingNumber ?? $groupOr,
                    'or_number' => $groupOr,
                    'idempotency_key' => $index === 0 ? $idempotencyKey : null,
                    'notes' => $enrichedNotes,
                    'recorded_by' => $recordedBy?->user_id,
                    'status' => RentalPaymentStatus::COMPLETED,
                ]);

                RevenueClerkCollectorLogObserver::recordedRentalPayment(
                    $lockedRental,
                    $groupPayment,
                    $groupAmount,
                    $recordedBy
                );

                // Apply payment across this group's bills and generate PaymentAllocation records
                foreach ($group as $row) {
                    $bill = $row['bill'];

                    if ($row['full']) {
                        $bill->update([
                            'amount_paid' => $bill->amount_due,
                            'status' => 'paid',
                        ]);
                    } else {
                        $bill->update([
                            'amount_paid' => $bill->amount_paid + $row['applied'],
                            'status' => 'partial',
                        ]);
                    }

                    PaymentAllocation::create([
                        'payment_id' => $groupPayment->payment_id,
                        'bill_id' => $bill->bill_id,
                        'charge_type' => 'monthly_rent',
                        'amount_applied' => $row['applied'],
                        'billing_period_label' => $row['label'],
                        'allocation_status' => $row['full'] ? 'full' : 'partial',
                        'notes' => "Allocated to Bill #{$bill->bill_id} ({$row['label']})",
                    ]);
                }

                if ($index === 0) {
                    $payment = $groupPayment;
                } else {
                    $this->advancePayment = $groupPayment;
                }
            }

            $lockedRental->refresh();
            $lockedRental->syncPaymentStatusFromCurrentBill();

            // Invalidate Navigation Badge Cache so sidebar count updates instantly
            app(NavigationBadgeService::class)->clearCacheForRoles([
                'revenue_clerk_collector',
                'rcc',
                'market_supervisor',
                'supervisor',
            ]);

            // Notify Vendor (+ Head) about payment received (Rule 6)
            $vendorUser = $lockedRental->vendor?->user;
            if ($vendorUser) {
                $stallNumber = $lockedRental->stall?->stall_number ?? 'Stall';
                app(NotificationService::class)->send(
                    new PaymentReceivedNotification($stallNumber, $amount),
                    $vendorUser
                );
            }

            return $payment;
        });
    }

    /**
     * @return Collection<int, RentalBill>
     */
    protected function resolveBillsToPay(StallRental $stallRental, ?RentalBill $targetBill)
    {
        if ($targetBill) {
            return collect([$targetBill]);
        }

        // Always resolve bills in strict chronological order (oldest unpaid envelope first)
        return $stallRental->getOutstandingBills();
    }

    /**
     * Auto-generate future sequential monthly bills for advance rental payments.
     *
     * @return Collection<int, RentalBill>
     */
    protected function generateAdvanceBillsForPayment(
        StallRental $rental,
        float $advanceAmount,
        Collection $existingBills
    ): Collection {
        $generatedBills = collect();
        $monthlyRent = (float) $rental->monthly_rent;

        if ($monthlyRent <= 0) {
            return $generatedBills;
        }

        // Determine starting future month
        $latestBillDate = $rental->rentalBills()->max('billing_month');
        $nextMonth = $latestBillDate
            ? Carbon::parse($latestBillDate)->addMonth()->startOfMonth()
            : now()->addMonth()->startOfMonth();

        $contractEndDate = $rental->end_date ? Carbon::parse($rental->end_date)->endOfMonth() : now()->addYears(5);
        $remainingAdvance = $advanceAmount;
        $occupancyDay = $rental->occupancy_start_date ? Carbon::parse($rental->occupancy_start_date)->day : 1;

        while ($remainingAdvance > 0) {
            if ($nextMonth->gt($contractEndDate)) {
                // If advance exceeds contract period
                break;
            }

            $billingMonthString = $nextMonth->format('Y-m-01');

            // Check if bill for this month already exists
            $existingBill = $rental->rentalBills()->whereDate('billing_month', $billingMonthString)->first();

            if (! $existingBill) {
                $dueDate = $nextMonth->copy()->setDay(min($occupancyDay, $nextMonth->daysInMonth));
                $billNumber = 'BILL-'.$rental->rental_id.'-'.$nextMonth->format('Ym').'-'.str_pad(mt_rand(1, 999), 3, '0', STR_PAD_LEFT);

                $newBill = RentalBill::create([
                    'rental_id' => $rental->rental_id,
                    'bill_number' => $billNumber,
                    'billing_month' => $billingMonthString,
                    'due_date' => $dueDate,
                    'amount_due' => $monthlyRent,
                    'amount_paid' => 0,
                    'status' => 'pending',
                ]);

                $generatedBills->push($newBill);
            } else {
                $generatedBills->push($existingBill);
            }

            $remainingAdvance -= $monthlyRent;
            $nextMonth->addMonth()->startOfMonth();
        }

        return $generatedBills;
    }
}
