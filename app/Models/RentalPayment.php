<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class RentalPayment extends Model
{
    use HasFactory;
    
    protected $primaryKey = 'payment_id';
    protected $fillable = [
        'rental_id',
        'amount_due',
        'amount_paid',
        'due_date',
        'payment_date',
        'payment_status',
        'payment_method',
        'reference_number',
        'notes',
        'recorded_by',
        'receipt_url',
    ];

    protected $casts = [
        'amount_due' => 'decimal:2',
        'amount_paid' => 'decimal:2',
        'due_date' => 'date',
        'payment_date' => 'date',
    ];

    public function rental()
    {
        return $this->belongsTo(StallRental::class, 'rental_id', 'rental_id');
    }

    public function recordedBy()
    {
        return $this->belongsTo(User::class, 'recorded_by', 'user_id');
    }

    public function getBalanceAttribute()
    {
        return $this->amount_due - $this->amount_paid;
    }

    public function getIsOverdueAttribute()
    {
        return $this->payment_status === 'pending' && $this->due_date < now()->startOfDay();
    }

    public function getIsPaidAttribute()
    {
        return $this->payment_status === 'completed' || $this->amount_paid >= $this->amount_due;
    }

    // Generate reference number automatically
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($payment) {
            if (empty($payment->reference_number)) {
                $payment->reference_number = 'RP-' . date('Y') . '-' . str_pad(static::max('payment_id') + 1, 3, '0', STR_PAD_LEFT);
            }
        });
    }
}
