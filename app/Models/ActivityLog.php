<?php

namespace App\Models;

use App\Enums\UserRole;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class ActivityLog extends Model
{
    protected $fillable = [
        'user_id',
        'action',
        'subject_type',
        'subject_id',
        'description',
        'user_agent',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    protected $appends = [
        'formatted_action',
        'action_badge_color',
        'subject_name',
    ];

    /**
     * Get the user that performed the activity.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    /**
     * Get the subject model that the activity was performed on.
     */
    public function subject(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Scope to filter logs based on user role permissions.
     * - Head: Can see all logs
     * - Market Supervisor: Can see logs for their department/modules
     * - Revenue Clerk Collector: Can see logs for their own actions and financial modules
     * - Vendor: Can only see their own logs
     */
    public function scopeForUserRole(Builder $query, UserRole $role, ?int $userId = null): Builder
    {
        return match ($role) {
            UserRole::HEAD => $query, // Head can see all logs
            UserRole::SUPERVISOR => $query->where(function ($q) {
                // Supervisors can see logs for market-related modules and their own actions
                $q->where('subject_type', 'like', '%Stall%')
                    ->orWhere('subject_type', 'like', '%Rental%')
                    ->orWhere('subject_type', 'like', '%Application%')
                    ->orWhere('subject_type', 'like', '%Market%')
                    ->orWhere('user_id', auth()->user()?->user_id)
                    ->orWhere('action', 'login')  // Also show login actions
                    ->orWhere('action', 'logout'); // Also show logout actions
            }),
            UserRole::REVENUE_CLERK_COLLECTOR => $query->where(function ($q) {
                // Revenue clerks can see financial logs and their own actions
                $q->where('subject_type', 'like', '%Payment%')
                    ->orWhere('subject_type', 'like', '%Revenue%')
                    ->orWhere('subject_type', 'like', '%Billing%')
                    ->orWhere('action', 'login')
                    ->orWhere('action', 'logout')
                    ->orWhere('user_id', auth()->user()?->user_id);
            }),
            UserRole::VENDOR => $query->where('user_id', $userId ?? auth()->id()), // Vendors see only their logs
            default => $query->where('user_id', $userId ?? auth()->id()),
        };
    }

    /**
     * Scope to filter logs by action type.
     */
    public function scopeByAction(Builder $query, string $action): Builder
    {
        return $query->where('action', $action);
    }

    /**
     * Scope to filter logs by subject type.
     */
    public function scopeBySubjectType(Builder $query, string $subjectType): Builder
    {
        return $query->where('subject_type', $subjectType);
    }

    /**
     * Scope to filter logs by user.
     */
    public function scopeByUser(Builder $query, int $userId): Builder
    {
        return $query->where('user_id', $userId);
    }

    /**
     * Scope to filter logs by date range.
     */
    public function scopeByDateRange(Builder $query, ?string $startDate, ?string $endDate): Builder
    {
        if ($startDate) {
            $query->whereDate('created_at', '>=', $startDate);
        }

        if ($endDate) {
            $query->whereDate('created_at', '<=', $endDate);
        }

        return $query;
    }

    /**
     * Scope to search logs by description.
     */
    public function scopeSearchDescription(Builder $query, string $search): Builder
    {
        return $query->where('description', 'like', "%{$search}%");
    }

    /**
     * Scope to get critical actions (delete, update).
     */
    public function scopeCritical(Builder $query): Builder
    {
        return $query->whereIn('action', ['delete', 'update']);
    }

    /**
     * Get the action badge color for frontend display.
     */
    public function getActionBadgeColorAttribute(): string
    {
        return match ($this->action) {
            'create' => 'green',
            'update' => 'blue',
            'delete' => 'red',
            'login' => 'emerald',
            'logout' => 'gray',
            default => 'gray',
        };
    }

    /**
     * Get the formatted action name for display.
     */
    public function getFormattedActionAttribute(): string
    {
        return match ($this->action) {
            'create' => 'Created',
            'update' => 'Updated',
            'delete' => 'Deleted',
            'login' => 'Login',
            'logout' => 'Logout',
            default => ucfirst($this->action),
        };
    }

    /**
     * Get the subject model name without namespace.
     */
    public function getSubjectNameAttribute(): ?string
    {
        return $this->subject_type ? class_basename($this->subject_type) : null;
    }
}
