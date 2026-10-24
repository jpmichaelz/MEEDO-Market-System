<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Stall extends Model
{
    use HasFactory;

    protected $table = 'stalls';

    protected $primaryKey = 'stall_id';

    public function getRouteKeyName(): string
    {
        return 'stall_id';
    }

    protected $fillable = [
        'section_id',
        'stall_number',
        'title',
        'rental_rate',
        'status',
        'establishment_id',
        'svg_cell_id',
    ];

    protected $casts = [
        'rental_rate' => 'decimal:2',
    ];

    public function section()
    {
        return $this->belongsTo(Section::class, 'section_id', 'section_id');
    }

    public function establishment()
    {
        return $this->belongsTo(Establishment::class, 'establishment_id');
    }

    public function stallRentals()
    {
        return $this->hasMany(StallRental::class, 'stall_id', 'stall_id');
    }

    public function activeRental()
    {
        return $this->hasOne(StallRental::class, 'stall_id', 'stall_id')
            ->where('rental_status', 'active');
    }

    public function rentalApplications()
    {
        return $this->hasMany(RentalApplication::class, 'stall_id', 'stall_id');
    }

    public function holderApplication()
    {
        return $this->hasOne(RentalApplication::class, 'stall_id', 'stall_id')
            ->where('application_status', 'approved')
            ->latestOfMany('application_id');
    }

    public function maintenanceTickets()
    {
        return $this->hasMany(MaintenanceTicket::class, 'stall_id', 'stall_id');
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
