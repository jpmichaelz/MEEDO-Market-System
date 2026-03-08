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
        return $this->belongsTo(User::class, 'reviewed_by', 'user_id');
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

    // Helper to get reviewer name through user relationship
    public function getReviewerNameAttribute()
    {
        $reviewer = $this->reviewer;
        if (!$reviewer) {
            return 'Not reviewed yet';
        }
        
        $firstName = $reviewer->first_name ?? '';
        $lastName = $reviewer->last_name ?? '';
        
        return trim($firstName . ' ' . $lastName) ?: 'Unknown Reviewer';
    }
}
