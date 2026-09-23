<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OfflineSyncLog extends Model
{
    use HasFactory;

    protected $primaryKey = 'sync_id';

    protected $fillable = [
        'client_uuid',
        'user_id',
        'action_type',
        'status',
        'payload',
        'response_data',
        'error_message',
        'client_timestamp',
    ];

    protected $casts = [
        'payload' => 'array',
        'response_data' => 'array',
        'client_timestamp' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
