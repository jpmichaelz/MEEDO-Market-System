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

    // Helper to get vendor full name directly from vendor profile or user fallback
    public function getVendorNameAttribute()
    {
        if ($this->vendor) {
            $name = trim(($this->vendor->first_name ?? '').' '.($this->vendor->last_name ?? ''));
            if ($name !== '') {
                return $name;
            }
        }

        $user = $this->vendor?->user;
        if ($user) {
            return $user->full_name;
        }

        return 'Unknown Vendor';
    }

    public function reviewer()
    {
        return $this->belongsTo(Staff::class, 'reviewed_by', 'staff_id');
    }

    // Helper to get reviewer name through user relationship
    public function getReviewerNameAttribute()
    {
        $reviewer = $this->reviewer;
        if (! $reviewer) {
            return 'Not reviewed yet';
        }

        $firstName = $reviewer->first_name ?? '';
        $last_name = $reviewer->last_name ?? '';

        return trim($firstName.' '.$last_name) ?: 'Unknown Reviewer';
    }
}
