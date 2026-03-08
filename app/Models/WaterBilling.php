<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class WaterBilling extends Model
{
    use HasFactory;
    
    protected $table = 'water_billing';
    protected $primaryKey = 'water_bill_id';
    
    protected $fillable = [
        'rental_id',
        'previous_reading',
        'present_reading',
        'usage',
        'rate',
        'total_billing',
        'billing_period_start',
        'billing_period_end',
        'due_date',
        'payment_date',
        'status',
        'payment_method',
        'reference_number',
        'notes',
        'recorded_by',
        'receipt_url',
    ];

    protected $casts = [
        'previous_reading' => 'decimal:2',
        'present_reading' => 'decimal:2',
        'usage' => 'decimal:2',
        'rate' => 'decimal:2',
        'total_billing' => 'decimal:2',
        'billing_period_start' => 'date',
        'billing_period_end' => 'date',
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

    public function getIsOverdueAttribute()
    {
        return $this->status === 'pending' && $this->due_date < now()->startOfDay();
    }

    public function getIsPaidAttribute()
    {
        return $this->status === 'paid';
    }

    // Generate reference number automatically
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($billing) {
            if (empty($billing->reference_number)) {
                $billing->reference_number = 'WB-' . date('Y') . '-' . str_pad(static::max('water_bill_id') + 1, 3, '0', STR_PAD_LEFT);
            }
        });

        static::saving(function ($billing) {
            // Auto-calculate usage and total billing
            $billing->usage = $billing->present_reading - $billing->previous_reading;
            $billing->total_billing = $billing->usage * $billing->rate;
        });
    }
}
