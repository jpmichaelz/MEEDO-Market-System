<?php

namespace App\Models;

use App\Enums\RentalPaymentStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;

class StallRental extends Model
{
    use HasFactory, SoftDeletes;

    protected $primaryKey = 'rental_id';

    protected $fillable = [
        'vendor_id',
        'stall_id',
        'occupancy_start_date',
        'intended_start_date',
        'security_deposit_due_at',
        'application_id',
        'start_date',
        'end_date',
        'rental_status',
        'record_source',
        'monthly_rent',
        'total_amount',
        'payment_status',
        'notes',
        'current_balance',
        'last_bill_generated_date',
        'terminated_at',
        'termination_reason',
        'termination_notes',
        'terminated_by',
        'termination_requested_at',
        'termination_requested_by',
        'termination_request_status',
        'termination_request_rejection_reason',
        'balance_override',
        'balance_override_notes',
    ];

    protected $casts = [
        'occupancy_start_date' => 'date',
        'intended_start_date' => 'date',
        'security_deposit_due_at' => 'datetime',
        'start_date' => 'date',
        'end_date' => 'date',
        'last_bill_generated_date' => 'date',
        'terminated_at' => 'datetime',
        'termination_requested_at' => 'datetime',
        'balance_override' => 'boolean',
        'monthly_rent' => 'decimal:2',
        'current_balance' => 'decimal:2',
    ];

    public function hasSecurityDepositPaid(): bool
    {
        return $this->rentalPayments()
            ->where('payment_type', 'security_deposit')
            ->where('status', '!=', RentalPaymentStatus::VOIDED->value)
            ->exists();
    }

    public function isSecurityDepositExpired(): bool
    {
        return $this->rental_status === 'pending'
            && $this->security_deposit_due_at !== null
            && $this->security_deposit_due_at < now();
    }

    public function daysUntilDepositExpiry(): int
    {
        if (! $this->security_deposit_due_at) {
            return 0;
        }

        return max(0, (int) now()->diffInDays($this->security_deposit_due_at, false));
    }

    public function getSecurityDepositAmount(): float
    {
        return (float) ($this->stall?->rental_rate ?? $this->monthly_rent);
    }

    public function vendor()
    {
        return $this->belongsTo(Vendor::class, 'vendor_id', 'vendor_id');
    }

    public function stall()
    {
        return $this->belongsTo(Stall::class, 'stall_id', 'stall_id');
    }

    public function terminatedByUser()
    {
        return $this->belongsTo(User::class, 'terminated_by', 'user_id');
    }

    public function terminationRequestedByUser()
    {
        return $this->belongsTo(User::class, 'termination_requested_by', 'user_id');
    }

    public function isTerminated(): bool
    {
        return $this->rental_status === 'terminated';
    }

    public function canBeTerminated(): bool
    {
        return $this->rental_status === 'active';
    }

    public function hasPendingTerminationRequest(): bool
    {
        return $this->termination_request_status === 'pending';
    }

    public function hasOutstandingBalance(): bool
    {
        return $this->calculateOutstandingBalance() > 0;
    }

    public function rentalApplication()
    {
        return $this->belongsTo(RentalApplication::class, 'application_id', 'application_id');
    }

    public function rentalBills()
    {
        return $this->hasMany(RentalBill::class, 'rental_id', 'rental_id');
    }

    public function rentalPayments()
    {
        return $this->hasMany(RentalPayment::class, 'rental_id', 'rental_id');
    }

    public function latestPayment()
    {
        return $this->hasOne(RentalPayment::class, 'rental_id', 'rental_id')
            ->latestOfMany('payment_date');
    }

    public function getActiveStatusAttribute()
    {
        return $this->rental_status === 'active' &&
            $this->end_date >= now()->startOfDay();
    }

    public function calculateOutstandingBalance()
    {
        if ($this->relationLoaded('rentalBills')) {
            return (float) $this->rentalBills
                ->whereIn('status', ['pending', 'overdue', 'partial'])
                ->sum(fn ($bill) => (float) ($bill->amount_due - $bill->amount_paid));
        }

        return (float) $this->rentalBills()
            ->whereIn('status', ['pending', 'overdue', 'partial'])
            ->sum(DB::raw('amount_due - amount_paid'));
    }

    public function getOutstandingBills()
    {
        if ($this->relationLoaded('rentalBills')) {
            return $this->rentalBills
                ->whereIn('status', ['pending', 'overdue', 'partial'])
                ->sortBy([
                    ['billing_month', 'asc'],
                    ['due_date', 'asc'],
                ])
                ->values();
        }

        return $this->rentalBills()
            ->whereIn('status', ['pending', 'overdue', 'partial'])
            ->orderBy('billing_month', 'asc')
            ->orderBy('due_date', 'asc')
            ->get();
    }

    public function getOverdueBills()
    {
        if ($this->relationLoaded('rentalBills')) {
            return $this->rentalBills
                ->where('status', 'overdue')
                ->sortBy('due_date')
                ->values();
        }

        return $this->rentalBills()
            ->where('status', 'overdue')
            ->orderBy('due_date', 'asc')
            ->get();
    }

    public function getCurrentMonthBill(): ?RentalBill
    {
        return $this->rentalBills()
            ->whereDate('billing_month', now()->startOfMonth())
            ->first();
    }

    public function getCurrentMonthOutstandingBalance(): float
    {
        $bill = $this->getCurrentMonthBill();

        if (! $bill) {
            return (float) $this->monthly_rent;
        }

        if ($bill->status === 'paid') {
            return 0;
        }

        return (float) $bill->calculateRemainingBalance();
    }

    public function calculateOverdueBalance(): float
    {
        $currentMonthStart = now()->startOfMonth();

        if ($this->relationLoaded('rentalBills')) {
            return (float) $this->rentalBills
                ->filter(fn ($bill) => in_array($bill->status, ['pending', 'overdue', 'partial'], true)
                    && ($bill->status === 'overdue' || ($bill->billing_month && $bill->billing_month->lt($currentMonthStart))))
                ->sum(fn ($bill) => (float) ($bill->amount_due - $bill->amount_paid));
        }

        return (float) $this->rentalBills()
            ->whereIn('status', ['pending', 'overdue', 'partial'])
            ->where(function ($q) use ($currentMonthStart) {
                $q->where('status', 'overdue')
                    ->orWhere('billing_month', '<', $currentMonthStart);
            })
            ->sum(DB::raw('amount_due - amount_paid'));
    }

    public function syncPaymentStatusFromCurrentBill(): void
    {
        $currentBill = $this->getCurrentMonthBill();

        $hasOverdueBills = $this->rentalBills()
            ->where('status', 'overdue')
            ->exists();

        $outstanding = (float) $this->calculateOutstandingBalance();

        $paymentStatus = match (true) {
            $hasOverdueBills => 'overdue',
            $outstanding <= 0 => 'paid',
            $currentBill?->status === 'paid' => 'paid',
            $currentBill?->status === 'partial' => 'partial',
            default => 'unpaid',
        };

        $this->update([
            'payment_status' => $paymentStatus,
            'current_balance' => $outstanding,
        ]);
    }

    public function applyPaymentToBalance($amount)
    {
        $remainingAmount = $amount;
        $outstandingBills = $this->getOutstandingBills();

        foreach ($outstandingBills as $bill) {
            if ($remainingAmount <= 0) {
                break;
            }

            $billRemaining = $bill->calculateRemainingBalance();

            if ($remainingAmount >= $billRemaining) {
                $bill->markAsPaid();
                $remainingAmount -= $billRemaining;
            } else {
                $bill->applyPayment($remainingAmount);
                $remainingAmount = 0;
            }
        }

        $this->current_balance = $this->calculateOutstandingBalance();
        $this->save();

        return $remainingAmount;
    }
}
