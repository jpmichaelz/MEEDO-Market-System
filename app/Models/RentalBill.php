<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class RentalBill extends Model
{
    use HasFactory, SoftDeletes;

    protected $primaryKey = 'bill_id';

    protected $fillable = [
        'rental_id',
        'bill_number',
        'billing_month',
        'due_date',
        'amount_due',
        'amount_paid',
        'status',
        'notes',
    ];

    protected $casts = [
        'billing_month' => 'date',
        'due_date' => 'date',
        'amount_due' => 'decimal:2',
        'amount_paid' => 'decimal:2',
    ];

    protected $appends = [
        'amount',
        'billing_period_start',
        'billing_period_end',
    ];

    public function getAmountAttribute()
    {
        return $this->amount_due;
    }

    public function getBillingPeriodStartAttribute()
    {
        if ($this->billing_month) {
            return $this->billing_month->copy()->startOfMonth()->toDateString();
        }

        return $this->created_at ? $this->created_at->copy()->startOfMonth()->toDateString() : null;
    }

    public function getBillingPeriodEndAttribute()
    {
        if ($this->billing_month) {
            return $this->billing_month->copy()->endOfMonth()->toDateString();
        }

        return $this->due_date ? $this->due_date->toDateString() : null;
    }

    public function rental()
    {
        return $this->belongsTo(StallRental::class, 'rental_id', 'rental_id');
    }

    public function rentalPayments()
    {
        return $this->hasMany(RentalPayment::class, 'bill_id', 'bill_id');
    }

    public function allocations()
    {
        return $this->hasMany(PaymentAllocation::class, 'bill_id', 'bill_id');
    }

    public function calculateRemainingBalance()
    {
        return $this->amount_due - $this->amount_paid;
    }

    public function isOverdue()
    {
        return $this->due_date < now() && $this->status !== 'paid';
    }

    public function markAsPaid()
    {
        $this->update([
            'status' => 'paid',
            'amount_paid' => $this->amount_due,
        ]);
    }

    public function applyPayment($amount)
    {
        $this->amount_paid += $amount;

        if ($this->amount_paid >= $this->amount_due) {
            $this->status = 'paid';
            $this->amount_paid = $this->amount_due;
        } elseif ($this->amount_paid > 0) {
            $this->status = 'partial';
        }

        $this->save();
    }
}
