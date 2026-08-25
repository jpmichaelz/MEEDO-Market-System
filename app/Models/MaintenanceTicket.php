<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class MaintenanceTicket extends Model
{
    use HasFactory;

    protected $table = 'stall_maintenance_tickets';

    protected $primaryKey = 'ticket_id';

    protected $fillable = [
        'ticket_number',
        'stall_id',
        'vendor_id',
        'issue_type',
        'title',
        'description',
        'photo_path',
        'priority',
        'status',
        'assigned_staff_id',
        'resolution_notes',
        'resolved_at',
    ];

    protected $casts = [
        'resolved_at' => 'datetime',
    ];

    protected $appends = [
        'photo_url',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($ticket) {
            if (empty($ticket->ticket_number)) {
                $year = date('Y');
                $lastTicket = static::whereYear('created_at', $year)
                    ->orderByDesc('ticket_id')
                    ->first();

                $nextNumber = $lastTicket ? ((int) substr($lastTicket->ticket_number, -5)) + 1 : 1;
                $ticket->ticket_number = sprintf('TKT-%s-%05d', $year, $nextNumber);
            }
        });
    }

    public function vendor()
    {
        return $this->belongsTo(Vendor::class, 'vendor_id', 'vendor_id');
    }

    public function stall()
    {
        return $this->belongsTo(Stall::class, 'stall_id', 'stall_id');
    }

    public function assignedStaff()
    {
        return $this->belongsTo(Staff::class, 'assigned_staff_id', 'staff_id');
    }

    public function getPhotoUrlAttribute(): ?string
    {
        if (! $this->photo_path) {
            return null;
        }

        return Storage::disk('public')->url($this->photo_path);
    }

    /**
     * Scope for filtering tickets
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['status'] ?? null, function ($q, $status) {
                if ($status !== 'all') {
                    $q->where('status', $status);
                }
            })
            ->when($filters['priority'] ?? null, function ($q, $priority) {
                if ($priority !== 'all') {
                    $q->where('priority', $priority);
                }
            })
            ->when($filters['issue_type'] ?? null, function ($q, $type) {
                if ($type !== 'all') {
                    $q->where('issue_type', $type);
                }
            })
            ->when($filters['search'] ?? null, function ($q, $search) {
                $q->where(function ($inner) use ($search) {
                    $inner->where('ticket_number', 'like', "%{$search}%")
                        ->orWhere('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhereHas('stall', function ($stallQuery) use ($search) {
                            $stallQuery->where('stall_number', 'like', "%{$search}%");
                        })
                        ->orWhereHas('vendor', function ($vendorQuery) use ($search) {
                            $vendorQuery->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%");
                        });
                });
            });
    }
}
