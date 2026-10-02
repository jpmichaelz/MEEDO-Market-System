<?php

namespace App\Models;

use App\Observers\RentalApplicationObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[ObservedBy([RentalApplicationObserver::class])]
class RentalApplication extends Model
{
    use HasFactory;

    protected $table = 'rental_applications';

    protected $primaryKey = 'application_id';

    protected $fillable = [
        'vendor_id',
        'stall_id',
        'application_status',
        'record_source',
        'submitted_at',
        'reviewed_at',
        'reviewed_by',
        'rejection_reason',
        'notes',
        'scheduled_raffle_at',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'reviewed_at' => 'datetime',
        'scheduled_raffle_at' => 'datetime',
    ];

    /**
     * Get the vendor that submitted the application.
     */
    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class, 'vendor_id', 'vendor_id')->withTrashed();
    }

    /**
     * Get the stall for this application.
     */
    public function stall(): BelongsTo
    {
        return $this->belongsTo(Stall::class, 'stall_id', 'stall_id');
    }

    /**
     * Get the reviewer (market supervisor) who reviewed this application.
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by', 'user_id');
    }

    public function stallRental(): HasOne
    {
        return $this->hasOne(StallRental::class, 'application_id', 'application_id')
            ->latestOfMany('rental_id');
    }

    public function stallRentals(): HasMany
    {
        return $this->hasMany(StallRental::class, 'application_id', 'application_id');
    }

    public function currentStallRental(): HasOne
    {
        return $this->hasOne(StallRental::class, 'application_id', 'application_id')
            ->whereIn('rental_status', ['active', 'pending'])
            ->latestOfMany('rental_id');
    }

    /**
     * Scope a query to only include applications awaiting review (pending or under_review).
     */
    public function scopeAwaitingReview($query)
    {
        return $query->whereIn('application_status', ['pending', 'under_review']);
    }

    /**
     * Check if application is pending review.
     */
    public function isPending(): bool
    {
        return in_array($this->application_status, ['pending', 'under_review'], true);
    }

    /**
     * Check if application is approved.
     */
    public function isApproved(): bool
    {
        return $this->application_status === 'approved';
    }

    /**
     * Check if application is rejected.
     */
    public function isRejected(): bool
    {
        return $this->application_status === 'rejected';
    }

    /**
     * Mark application as approved.
     */
    public function markAsApproved(?int $reviewerId = null, ?string $notes = null): void
    {
        $this->update([
            'application_status' => 'approved',
            'reviewed_at' => now(),
            'reviewed_by' => $reviewerId,
            'notes' => $notes,
        ]);
    }

    /**
     * Mark application as rejected.
     */
    public function markAsRejected(int $reviewerId, string $reason): void
    {
        $this->update([
            'application_status' => 'rejected',
            'reviewed_at' => now(),
            'reviewed_by' => $reviewerId,
            'rejection_reason' => $reason,
        ]);
    }

    /**
     * Mark application as under review.
     */
    public function markAsUnderReview(int $reviewerId): void
    {
        $this->update([
            'application_status' => 'under_review',
            'reviewed_at' => now(),
            'reviewed_by' => $reviewerId,
        ]);
    }
}
