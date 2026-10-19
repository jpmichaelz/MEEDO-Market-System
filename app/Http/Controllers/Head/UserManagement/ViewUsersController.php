<?php

namespace App\Http\Controllers\Head\UserManagement;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ViewUsersController extends Controller
{
    /**
     * Display the manage users page or return JSON data for API requests.
     */
    public function __invoke(Request $request)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        // Start with base query
        $query = User::with(['vendor', 'staff'])->whereIn('role', [
            UserRole::VENDOR,
            UserRole::SUPERVISOR,
            UserRole::REVENUE_CLERK_COLLECTOR,
            UserRole::HEAD,
        ]);

        // Apply search filter
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->whereHas('vendor', function ($subQ) use ($request) {
                    $subQ->where('first_name', 'like', '%'.$request->search.'%')
                        ->orWhere('last_name', 'like', '%'.$request->search.'%')
                        ->orWhere('email', 'like', '%'.$request->search.'%');
                })
                    ->orWhereHas('staff', function ($subQ) use ($request) {
                        $subQ->where('first_name', 'like', '%'.$request->search.'%')
                            ->orWhere('last_name', 'like', '%'.$request->search.'%')
                            ->orWhere('email', 'like', '%'.$request->search.'%');
                    })
                    ->orWhere('users.username', 'like', '%'.$request->search.'%');
            });
        }

        // Apply role filter
        if ($request->role) {
            $query->where('role', $request->role);
        }

        // Check if this is a filtered API request from our React component
        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
                       $request->header('Accept') === 'application/json';
        $hasFilters = $request->hasAny(['search', 'role', 'supervisor_id']);

        if ($hasFilters && $isApiRequest) {
            // The table paginates client-side, so send the full (newest-first) list.
            $users = $query->orderByDesc('created_at')->orderByDesc('user_id')->paginate(1000);

            // Transform the data to include name and email fields
            $transformedUsers = $users->getCollection()->map(function ($user) {
                $nameData = [
                    'first_name' => null,
                    'last_name' => null,
                    'email' => $user->email,
                ];

                if ($user->vendor) {
                    $nameData['first_name'] = $user->vendor->first_name;
                    $nameData['last_name'] = $user->vendor->last_name;
                    if ($user->vendor->email) {
                        $nameData['email'] = $user->vendor->email;
                    }
                } elseif ($user->staff) {
                    $nameData['first_name'] = $user->staff->first_name;
                    $nameData['last_name'] = $user->staff->last_name;
                }

                return array_merge($user->toArray(), $nameData);
            });

            $users->setCollection($transformedUsers);

            return response()->json($users);
        }

        // For regular page requests, return the Inertia page with initial data
        $initialUsers = $query->orderByDesc('created_at')->orderByDesc('user_id')->paginate(1000);

        // Transform the data to include name and email fields
        $transformedInitialUsers = $initialUsers->getCollection()->map(function ($user) {
            $nameData = [
                'first_name' => null,
                'last_name' => null,
                'email' => $user->email,
            ];

            if ($user->vendor) {
                $nameData['first_name'] = $user->vendor->first_name;
                $nameData['last_name'] = $user->vendor->last_name;
                if ($user->vendor->email) {
                    $nameData['email'] = $user->vendor->email;
                }
            } elseif ($user->staff) {
                $nameData['first_name'] = $user->staff->first_name;
                $nameData['last_name'] = $user->staff->last_name;
            }

            return array_merge($user->toArray(), $nameData);
        });

        $initialUsers->setCollection($transformedInitialUsers);

        return Inertia::render('Head/Manage-Users/Index', [
            'initialUsers' => $initialUsers,
        ]);
    }
}
