<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\User;

class DashboardController extends Controller
{
    //
    public function index()
    {
        $user = User::with('vendor')->find(Auth::id());
        
        // Debug: Log what we're getting
        \Log::info('User ID: ' . Auth::id());
        \Log::info('User data: ' . json_encode($user));
        \Log::info('Vendor data: ' . json_encode($user->vendor));
        
        return Inertia::render('Vendor/Dashboard', [
            'auth' => [
                'user' => $user
            ]
        ]);
    }
}
