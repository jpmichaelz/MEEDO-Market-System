<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Models\Stall;

class Establishment extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
    ];

    
    public function stalls()
    {
        return $this->hasMany(Stall::class);
    }
}
