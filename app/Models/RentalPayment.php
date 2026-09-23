<?php

namespace App\Models;

use App\Enums\RentalPaymentStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class RentalPayment extends Model
{
    use HasFactory, SoftDeletes;

    protected $primaryKey = 'payment_id';

    protected $fillable = [
        'rental_id',
        'bill_id',
        'payment_tracking_number',
        'or_number',
        'idempotency_key',
        'payment_type',
        'amount',
        'payment_date',
        'payment_method',
        'recorded_by',
        'notes',
        'status',
        'voided_at',
        'void_reason',
        'voided_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'payment_date' => 'date',
        'voided_at' => 'datetime',
        'status' => RentalPaymentStatus::class,
    ];

    public function isSecurityDeposit(): bool
    {
        return $this->payment_type === 'security_deposit';
    }

    public function isVoided(): bool
    {
        return $this->status === RentalPaymentStatus::VOIDED || $this->voided_at !== null;
    }

    public function isActive(): bool
    {
        return ! $this->isVoided();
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

    public function voidedBy()
    {
        return $this->belongsTo(User::class, 'voided_by', 'user_id');
    }

    public function allocations()
    {
        return $this->hasMany(PaymentAllocation::class, 'payment_id', 'payment_id');
    }

    public function bill()
    {
        return $this->belongsTo(RentalBill::class, 'bill_id', 'bill_id');
    }
}
