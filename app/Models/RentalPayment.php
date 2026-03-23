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
        'amount',
        'payment_date',
        'payment_method',
        'recorded_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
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
}
