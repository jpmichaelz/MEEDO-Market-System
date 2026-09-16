<?php

namespace App\Http\Controllers\Head;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\HeadRequest\UpdateUserRequest;
use App\Models\User;
use Illuminate\Support\Facades\DB;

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

        return response()->json($user);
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
}
