<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class StallRental extends Model
{
    use HasFactory;
    
    protected $primaryKey = 'rental_id';
    protected $fillable = [
        'vendor_id',
        'stall_id',
        'start_date',
        'end_date',
        'rental_status',
        'monthly_rent',
        'notes',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'monthly_rent' => 'decimal:2',
    ];

    public function vendor()
    {
        return $this->belongsTo(Vendor::class, 'vendor_id', 'vendor_id');
    }

    public function stall()
    {
        return $this->belongsTo(Stall::class, 'stall_id', 'stall_id');
    }

    public function rentalPayments()
    {
        return $this->hasMany(RentalPayment::class, 'rental_id', 'rental_id');
    }

    public function waterBilling()
    {
        return $this->hasMany(WaterBilling::class, 'rental_id', 'rental_id');
    }

    public function getActiveStatusAttribute()
    {
        return $this->rental_status === 'active' && 
               $this->end_date >= now()->startOfDay();
    }
}
