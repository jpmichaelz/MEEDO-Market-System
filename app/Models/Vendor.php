<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Vendor extends Model
{
    //
    use HasFactory;

    protected $primaryKey = 'vendor_id';

    protected $fillable = [
        'user_id',
        'address',
        'age',
        'sex',
        'residence',
        'civil_status',
        'occupation',
        'annual_gross_income',
        'contact',
        'account_status',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function supervisor()
    {
        return $this->belongsTo(User::class, 'supervisor_id', 'user_id');
    }

    public function letterOfIntent()
    {
        return $this->hasOne(LetterOfIntent::class, 'vendor_id', 'vendor_id');
    }
}
