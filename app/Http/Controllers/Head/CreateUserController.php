<?php

namespace App\Http\Controllers\Head;

use App\Http\Controllers\Controller;
use App\Models\Staff;
use Illuminate\Support\Facades\DB;
use App\Http\Requests\HeadRequest\StoreSupervisorRequest;
use App\Models\User;
use App\Enums\UserRole;

class CreateUserController extends Controller
{
    /**
     * Store a newly created user in storage.
     */
    public function store(StoreSupervisorRequest $request)
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {

            // 1️ Create the user
            $user = User::create([
                'username'       => $validated['username'],
                'password'       => bcrypt($validated['password']),
                'role'           => $validated['role'],
            ]);

            // 2️ Create the staff
            Staff::create([
                'user_id'           => $user->user_id,
                'first_name'        => $validated['first_name'],
                'last_name'         => $validated['last_name'],
                'email'             => $validated['email'],
                'contact_number'    => $validated['contact_number'],
                'position'          => $validated['role'] === 'market_supervisor'
                                    ? 'Market Supervisor'
                                    : 'Revenue Clerk Collector',
                'employment_status' => 'active',
            ]);

        });

        return redirect()
            ->route('head.manage-users')
            ->with('success', 'Supervisor created successfully');
    }
}
