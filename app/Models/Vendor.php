<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Vendor extends Model
{
    //
    use HasFactory, SoftDeletes;

    protected $primaryKey = 'vendor_id';

    protected $fillable = [
        'user_id',
        'email',
        'first_name',
        'middle_name',
        'last_name',
        'supervisor_id',
        'address',
        'birthdate',
        'sex',
        'residence',
        'civil_status',
        'occupation',
        'annual_gross_income',
        'contact_number',
        'account_status',
        'approval_status',
        'record_source',
        'loi_required_by',
        'imported_at',
        'imported_by',
        'rejection_reason',
        'qr_value',
        'qr_code',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function supervisor()
    {
        return $this->belongsTo(User::class, 'supervisor_id', 'user_id');
    }

    public function letterOfIntent()
    {
        return $this->hasOne(LetterOfIntent::class, 'vendor_id', 'vendor_id')
            ->latestOfMany('loi_id');
    }

    public function lettersOfIntent()
    {
        return $this->hasMany(LetterOfIntent::class, 'vendor_id', 'vendor_id')
            ->orderByDesc('loi_id');
    }

    public function stallRentals()
    {
        return $this->hasMany(StallRental::class, 'vendor_id', 'vendor_id');
    }

    public function rentalApplications()
    {
        return $this->hasMany(RentalApplication::class, 'vendor_id', 'vendor_id');
    }

    public function maintenanceTickets()
    {
        return $this->hasMany(MaintenanceTicket::class, 'vendor_id', 'vendor_id');
    }

    public function activeRental()
    {
        return $this->hasOne(StallRental::class, 'vendor_id', 'vendor_id')
            ->where('rental_status', 'active')
            ->where('end_date', '>=', now())
            ->latestOfMany('rental_id');
    }

    public function getActiveRentalAttribute()
    {
        // If the relationship is already loaded, use it
        if ($this->relationLoaded('activeRental')) {
            return $this->getRelation('activeRental');
        }

        // If stallRentals are already loaded, filter from the collection
        if ($this->relationLoaded('stallRentals')) {
            return $this->stallRentals
                ->where('rental_status', 'active')
                ->where('end_date', '>=', now())
                ->first();
        }

        // Fallback to querying the database
        return $this->activeRental()->first();
    }

    public function getFullNameAttribute()
    {
        return trim("{$this->first_name} {$this->last_name}") ?: 'Unknown';
    }

    public function getIsActiveAttribute()
    {
        return $this->account_status === 'active';
    }

    public function getIsApprovedAttribute()
    {
        return $this->approval_status === 'approved';
    }

    public function getAgeAttribute(): ?int
    {
        return $this->birthdate ? Carbon::parse($this->birthdate)->age : null;
    }
}
