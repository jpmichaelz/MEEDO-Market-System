<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ForcePasswordChangeController extends Controller
{
    public function show()
    {
        return Inertia::render('auth/ChangePassword');
    }

    public function update(Request $request)
    {
        $request->validate([
            'current_password' => ['required'],
            'password' => ['required', 'string', 'min:8', 'confirmed', 'different:current_password'],
        ]);

        /** @var User $user */
        $user = $request->user();

        if (! Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => 'The current password is incorrect.',
            ]);
        }

        $user->update([
            'password' => Hash::make($request->password),
            'must_change_password' => false,
        ]);

        if ($user->role?->value === 'vendor' && $user->vendor?->approval_status !== 'approved') {
            return redirect()->route('vendor.pending-approval')
                ->with('success', 'Password updated successfully. Please upload your Letter of Intent to proceed.');
        }

        return redirect()->route('dashboard')
            ->with('success', 'Password updated successfully.');
    }
}
