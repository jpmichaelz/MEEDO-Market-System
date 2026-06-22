<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class StallRental extends Model
{
    use HasFactory;

    protected $primaryKey = 'rental_id';

    protected $fillable = [
        'vendor_id',
        'stall_id',
        'occupancy_start_date',
        'application_id',
        'start_date',
        'end_date',
        'rental_status',
        'monthly_rent',
        'total_amount',
        'payment_status',
        'notes',
        'current_balance',
        'last_bill_generated_date',
    ];

    protected $casts = [
        'occupancy_start_date' => 'date',
        'start_date' => 'date',
        'end_date' => 'date',
        'last_bill_generated_date' => 'date',
        'monthly_rent' => 'decimal:2',
        'current_balance' => 'decimal:2',
    ];

    public function vendor()
    {
        return $this->belongsTo(Vendor::class, 'vendor_id', 'vendor_id');
    }

    public function stall()
    {
        return $this->belongsTo(Stall::class, 'stall_id', 'stall_id');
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

    public function getActiveStatusAttribute()
    {
        return $this->rental_status === 'active' &&
            $this->end_date >= now()->startOfDay();
    }

    public function calculateOutstandingBalance()
    {
        return $this->rentalBills()
            ->whereIn('status', ['pending', 'overdue', 'partial'])
            ->sum(DB::raw('amount_due - amount_paid'));
    }

    public function getOutstandingBills()
    {
        return $this->rentalBills()
            ->whereIn('status', ['pending', 'overdue', 'partial'])
            ->orderBy('due_date', 'asc')
            ->get();
    }

    public function getOverdueBills()
    {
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

    public function syncPaymentStatusFromCurrentBill(): void
    {
        $bill = $this->getCurrentMonthBill();

        $paymentStatus = match ($bill?->status) {
            'paid' => 'paid',
            'partial' => 'partial',
            default => 'unpaid',
        };

        $this->update([
            'payment_status' => $paymentStatus,
            'current_balance' => $this->calculateOutstandingBalance(),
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
