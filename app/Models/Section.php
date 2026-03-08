<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Section extends Model
{
    use HasFactory;
    
    protected $table = 'sections';
    protected $primaryKey = 'section_id';
    protected $fillable = [
        'section_name',
        'description',
    ];

    public function stalls()
    {
        return $this->hasMany(Stall::class, 'section_id', 'section_id');
    }

    public function getOccupiedStallsCountAttribute()
    {
        return $this->stalls()->where('status', 'occupied')->count();
    }

    public function getAvailableStallsCountAttribute()
    {
        return $this->stalls()->where('status', 'available')->count();
    }

    public function getTotalStallsCountAttribute()
    {
        return $this->stalls()->count();
    }

    public function getOccupancyRateAttribute()
    {
        $total = $this->total_stalls_count;
        return $total > 0 ? round(($this->occupied_stalls_count / $total) * 100, 1) : 0;
    }
}
