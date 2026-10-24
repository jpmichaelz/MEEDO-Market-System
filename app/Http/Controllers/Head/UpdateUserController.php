<?php

namespace App\Http\Controllers\Head;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\HeadRequest\UpdateUserRequest;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;

class UpdateUserController extends Controller
{
    /**
     * Show the form for editing the specified user.
     */
    public function edit(User $user)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        $user->load(['staff', 'vendor']);

        $roleValue = $user->role instanceof \BackedEnum ? $user->role->value : (string) $user->role;

        return response()->json([
            'user_id' => $user->user_id,
            'username' => $user->username,
            'role' => $roleValue,
            'first_name' => $user->staff?->first_name ?? $user->vendor?->first_name ?? '',
            'last_name' => $user->staff?->last_name ?? $user->vendor?->last_name ?? '',
            'email' => $user->staff?->email ?? $user->vendor?->email ?? '',
            'contact_number' => $user->staff?->contact_number ?? $user->vendor?->contact_number ?? '',
        ]);
    }

    /**
     * Update the specified user in storage.
     */
    public function update(UpdateUserRequest $request, User $user)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        try {
            $validated = $request->validated();

            DB::transaction(function () use ($user, $validated) {
                // 1. Update user credentials & role
                $userUpdateData = [
                    'role' => $validated['role'],
                ];

                if (! empty($validated['password'])) {
                    $userUpdateData['password'] = bcrypt($validated['password']);
                }

                $user->update($userUpdateData);

                // 2. Update staff profile if exists
                if ($user->staff) {
                    $user->staff->update([
                        'first_name' => $validated['first_name'],
                        'last_name' => $validated['last_name'],
                        'email' => $validated['email'],
                        'contact_number' => $validated['contact_number'],
                        'position' => $validated['role'] === 'market_supervisor'
                                            ? 'Market Supervisor'
                                            : 'Revenue Clerk Collector',
                    ]);
                } elseif ($user->vendor) {
                    $user->vendor->update([
                        'first_name' => $validated['first_name'],
                        'last_name' => $validated['last_name'],
                        'email' => $validated['email'],
                        'contact_number' => $validated['contact_number'],
                    ]);
                }
            });

            return redirect()->route('head.manage-users')->with('success', 'User updated successfully');
        } catch (\Exception $e) {
            \Log::error('User update failed: '.$e->getMessage());

            return redirect()->back()->with('error', 'Failed to update user.');
        }
    }

    /**
     * Reset the specified user password by Head Administrator.
     */
    public function resetPassword(Request $request, $user_id)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validate([
            'password' => ['required', 'string', 'confirmed', Password::default()],
        ]);

        $user = User::findOrFail($user_id);
        $user->update([
            'password' => bcrypt($validated['password']),
            'must_change_password' => true,
        ]);

        ActivityLogger::log(
            action: 'update',
            subjectType: User::class,
            subjectId: $user->user_id,
            description: "Reset password for user {$user->username} (User #{$user->user_id})",
            user: $auth
        );

        return redirect()->back()->with('success', "Password for {$user->username} has been reset successfully.");
    }
}
