<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LetterOfIntent extends Model
{
    use HasFactory;

    protected $table = 'letter_of_intent';
    protected $primaryKey = 'loi_id';

    protected $fillable = [
        'vendor_id',
        'file_path',
        'file_name',
        'file_size',
        'approval_status',
        'reviewed_by',
        'review_date',
    ];

    protected $casts = [
        'review_date' => 'datetime',
    ];

    public function vendor()
    {
        return $this->belongsTo(Vendor::class, 'vendor_id');
    }

    public function reviewer()
    {
        return $this->belongsTo(Staff::class, 'reviewed_by');
    }

    // Helper to get vendor name through user relationship
    public function getVendorNameAttribute()
    {
        $user = $this->vendor?->user;
        if (!$user) {
            return 'Unknown Vendor';
        }
        
        $firstName = $user->first_name ?? '';
        $lastName = $user->last_name ?? '';
        
        return trim($firstName . ' ' . $lastName) ?: 'Unknown Vendor';
    }
}
