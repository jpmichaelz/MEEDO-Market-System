<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RentalPayment extends Model
{
    use HasFactory;

    protected $primaryKey = 'payment_id';

    protected $fillable = [
        'rental_id',
        'bill_id',
        'payment_tracking_number',
        'payment_type',
        'amount',
        'payment_date',
        'payment_method',
        'recorded_by',
        'notes',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'payment_date' => 'date',
    ];

    public function isSecurityDeposit(): bool
    {
        return $this->payment_type === 'security_deposit';
    }

    public function rental()
    {
        return $this->belongsTo(StallRental::class, 'rental_id', 'rental_id');
    }

    public function rentalBill()
    {
        return $this->belongsTo(RentalBill::class, 'bill_id', 'bill_id');
    }

    public function recordedBy()
    {
        return $this->belongsTo(User::class, 'recorded_by', 'user_id');
    }
}
