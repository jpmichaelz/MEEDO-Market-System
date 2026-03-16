<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Stall extends Model
{
    use HasFactory;
    
    protected $table = 'stalls';
    protected $primaryKey = 'stall_id';
    protected $fillable = [
        'section_id',
        'stall_number',
        'rental_rate',
        'status',
        'water_meter_id',
        'establishment',
    ];

    protected $casts = [
        'rental_rate' => 'decimal:2',
    ];

    public function section()
    {
        return $this->belongsTo(Section::class, 'section_id', 'section_id');
    }

    public function stallRentals()
    {
        return $this->hasMany(StallRental::class, 'stall_id', 'stall_id');
    }

    public function rentalApplications()
    {
        return $this->hasMany(RentalApplication::class, 'stall_id', 'stall_id');
    }

    public function getCurrentRentalAttribute()
    {
        return $this->stallRentals()
            ->where('rental_status', 'active')
            ->where('end_date', '>=', now())
            ->first();
    }

    public function getIsOccupiedAttribute()
    {
        return $this->status === 'occupied';
    }

    public function getOccupancyStatusAttribute()
    {
        return $this->is_occupied ? 'Occupied' : 'Available';
    }
}
