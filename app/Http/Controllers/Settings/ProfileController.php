<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $user->load(['vendor', 'staff']);

        $vendor = $user->vendor;
        $staff = $user->staff;

        return Inertia::render('settings/profile', [
            'status' => $request->session()->get('status'),
            'profileData' => [
                'full_name' => $vendor ? $vendor->full_name : ($staff ? trim("{$staff->first_name} {$staff->last_name}") : $user->username),
                'first_name' => $vendor ? $vendor->first_name : ($staff ? $staff->first_name : ''),
                'last_name' => $vendor ? $vendor->last_name : ($staff ? $staff->last_name : ''),
                'email' => $user->email ?? '',
                'contact_number' => $vendor ? $vendor->contact_number : ($staff ? $staff->contact_number : ''),
                'address' => $vendor ? $vendor->address : '',
                'birthdate' => $vendor ? $vendor->birthdate : '',
                'age' => $vendor ? $vendor->age : '',
                'sex' => $vendor ? $vendor->sex : '',
                'residence' => $vendor ? $vendor->residence : '',
                'civil_status' => $vendor ? $vendor->civil_status : '',
                'occupation' => $vendor ? $vendor->occupation : '',
                'annual_gross_income' => $vendor ? $vendor->annual_gross_income : '',
                'position' => $staff ? $staff->position : '',
                'employment_status' => $staff ? $staff->employment_status : '',
                'user_role' => $user->role?->value ?? (string) $user->role,
            ],
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        DB::transaction(function () use ($user, $validated) {
            $user->update([
                'username' => $validated['username'],
            ]);

            if ($user->vendor) {
                $user->vendor->update([
                    'first_name' => $validated['first_name'],
                    'last_name' => $validated['last_name'],
                    'email' => $validated['email'] ?? $user->vendor->email,
                    'contact_number' => $validated['contact_number'] ?? $user->vendor->contact_number,
                    'address' => $validated['address'] ?? $user->vendor->address,
                    'birthdate' => $validated['birthdate'] ?? $user->vendor->birthdate,
                    'age' => $validated['age'] ?? $user->vendor->age,
                    'sex' => $validated['sex'] ?? $user->vendor->sex,
                    'residence' => $validated['residence'] ?? $user->vendor->residence,
                    'civil_status' => $validated['civil_status'] ?? $user->vendor->civil_status,
                    'occupation' => $validated['occupation'] ?? $user->vendor->occupation,
                    'annual_gross_income' => $validated['annual_gross_income'] ?? $user->vendor->annual_gross_income,
                ]);
            } elseif ($user->staff) {
                $user->staff->update([
                    'first_name' => $validated['first_name'],
                    'last_name' => $validated['last_name'],
                    'email' => $validated['email'] ?? $user->staff->email,
                    'contact_number' => $validated['contact_number'] ?? $user->staff->contact_number,
                    'position' => $validated['position'] ?? $user->staff->position,
                ]);
            }
        });

        return to_route('profile.edit');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
