<?php

namespace App\Providers;

use Illuminate\Auth\EloquentUserProvider;
use Illuminate\Contracts\Auth\Authenticatable;

class CustomUserProvider extends EloquentUserProvider
{
    /**
     * Retrieve a user by the given credentials.
     *
     * @return Authenticatable|null
     */
    public function retrieveByCredentials(array $credentials)
    {
        $credentials = array_filter(
            $credentials,
            fn ($key) => ! str_contains($key, 'password'),
            ARRAY_FILTER_USE_KEY
        );

        if (empty($credentials)) {
            return null;
        }

        $loginId = $credentials['username'] ?? $credentials['email'] ?? null;

        if ($loginId !== null) {
            return $this->createModel()
                ->where(function ($query) use ($loginId) {
                    $query->where('username', $loginId)
                        ->orWhereHas('vendor', fn ($q) => $q->where('email', $loginId))
                        ->orWhereHas('staff', fn ($q) => $q->where('email', $loginId));
                })
                ->first();
        }

        return parent::retrieveByCredentials($credentials);
    }
}
