<?php

namespace App\Models;

use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, SoftDeletes, TwoFactorAuthenticatable;

    protected $primaryKey = 'user_id';

    /**
     * The field to use for authentication.
     */
    public function username()
    {
        return 'username';
    }

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'username',
        'password',
        'role',
        'email_verified_at',
        'must_change_password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    /**
     * The attributes that should be appended.
     *
     * @var list<string>
     */
    protected $appends = [
        'email',
        'full_name',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'email_verified_at' => 'datetime',
            'must_change_password' => 'boolean',
            'two_factor_confirmed_at' => 'datetime',
            'role' => UserRole::class,
        ];
    }

    public function vendor()
    {
        return $this->hasOne(Vendor::class, 'user_id', 'user_id');
    }

    public function staff()
    {
        return $this->hasOne(Staff::class, 'user_id', 'user_id');
    }

    public function ManageVendors()
    {
        return $this->hasMany(Vendor::class, 'supervisor_id', 'user_id');
    }

    public function getEmailAttribute()
    {
        if ($this->relationLoaded('vendor') && $this->vendor?->email) {
            return $this->vendor->email;
        }

        if ($this->relationLoaded('staff') && $this->staff?->email) {
            return $this->staff->email;
        }

        if ($this->vendor?->email) {
            return $this->vendor->email;
        }

        if ($this->staff?->email) {
            return $this->staff->email;
        }

        if ($this->user_id) {
            $vendorEmail = Vendor::where('user_id', $this->user_id)->value('email');
            if ($vendorEmail) {
                return $vendorEmail;
            }

            $staffEmail = Staff::where('user_id', $this->user_id)->value('email');
            if ($staffEmail) {
                return $staffEmail;
            }
        }

        return null;
    }

    public function getFullNameAttribute(): string
    {
        if ($this->relationLoaded('staff') && $this->staff) {
            $name = trim("{$this->staff->first_name} {$this->staff->last_name}");
            if ($name !== '') {
                return $name;
            }
        }

        if ($this->relationLoaded('vendor') && $this->vendor) {
            $name = trim("{$this->vendor->first_name} {$this->vendor->last_name}");
            if ($name !== '') {
                return $name;
            }
        }

        if ($this->staff) {
            $name = trim("{$this->staff->first_name} {$this->staff->last_name}");
            if ($name !== '') {
                return $name;
            }
        }

        if ($this->vendor) {
            $name = trim("{$this->vendor->first_name} {$this->vendor->last_name}");
            if ($name !== '') {
                return $name;
            }
        }

        return $this->username ?? 'User';
    }

    public function getNameAttribute(): string
    {
        return $this->full_name;
    }

    public function getEmailForPasswordReset()
    {
        return $this->email;
    }

    public function sendPasswordResetNotification($token)
    {
        $email = $this->email;

        if ($email) {
            $this->notify(new ResetPassword($token));
        }
    }
}
