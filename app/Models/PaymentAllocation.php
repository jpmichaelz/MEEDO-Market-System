<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaymentAllocation extends Model
{
    use HasFactory;

    protected $primaryKey = 'allocation_id';

    protected $fillable = [
        'payment_id',
        'bill_id',
        'charge_type',
        'amount_applied',
        'billing_period_label',
        'allocation_status',
        'notes',
    ];

    protected $casts = [
        'amount_applied' => 'decimal:2',
    ];

    public function rentalPayment()
    {
        return $this->belongsTo(RentalPayment::class, 'payment_id', 'payment_id');
    }

    public function rentalBill()
    {
        return $this->belongsTo(RentalBill::class, 'bill_id', 'bill_id');
    }

    public function bill()
    {
        return $this->belongsTo(RentalBill::class, 'bill_id', 'bill_id');
    }
}
