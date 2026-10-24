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

        // Apply search filter (name, email, username, or numeric user_id)
        $search = $request->input('search');
        if (is_string($search) && trim($search) !== '') {
            $trimmedSearch = trim($search);
            $cleanNumeric = ltrim($trimmedSearch, '#');

            $query->where(function ($q) use ($trimmedSearch, $cleanNumeric) {
                if (is_numeric($cleanNumeric)) {
                    $q->where('users.user_id', (int) $cleanNumeric);
                }

                $q->orWhereHas('vendor', function ($subQ) use ($trimmedSearch) {
                    $subQ->where('first_name', 'like', '%'.$trimmedSearch.'%')
                        ->orWhere('last_name', 'like', '%'.$trimmedSearch.'%')
                        ->orWhere('email', 'like', '%'.$trimmedSearch.'%');
                })
                    ->orWhereHas('staff', function ($subQ) use ($trimmedSearch) {
                        $subQ->where('first_name', 'like', '%'.$trimmedSearch.'%')
                            ->orWhere('last_name', 'like', '%'.$trimmedSearch.'%')
                            ->orWhere('email', 'like', '%'.$trimmedSearch.'%');
                    })
                    ->orWhere('users.username', 'like', '%'.$trimmedSearch.'%');
            });
        }

        // Apply role filter
        if ($request->filled('role')) {
            $role = $request->input('role');
            if ($role === 'supervisor') {
                $role = UserRole::SUPERVISOR->value;
            }
            $query->where('role', $role);
        }

        // Apply supervisor filter
        if ($request->filled('supervisor_id')) {
            $supervisorId = (int) $request->input('supervisor_id');
            $query->where(function ($q) use ($supervisorId) {
                $q->where('users.user_id', $supervisorId)
                    ->orWhereHas('vendor', function ($subQ) use ($supervisorId) {
                        $subQ->where('supervisor_id', $supervisorId);
                    });
            });
        }

        // Check if this is an API request from our React component
        $isApiRequest = $request->wantsJson() ||
                       ($request->header('X-Requested-With') === 'XMLHttpRequest' &&
                        $request->header('Accept') === 'application/json');

        if ($isApiRequest) {
            // The table paginates client-side, so send the full (newest-first) list.
            $users = $query->orderByDesc('created_at')->orderByDesc('user_id')->paginate(1000);

            // Transform the data to include name and email fields
            $transformedUsers = $users->getCollection()->map(function ($user) {
                $nameData = [
                    'first_name' => null,
                    'last_name' => null,
                    'email' => null,
                    'contact_number' => null,
                ];

                if ($user->vendor) {
                    $nameData['first_name'] = $user->vendor->first_name;
                    $nameData['last_name'] = $user->vendor->last_name;
                    $nameData['email'] = $user->vendor->email;
                    $nameData['contact_number'] = $user->vendor->contact_number;
                } elseif ($user->staff) {
                    $nameData['first_name'] = $user->staff->first_name;
                    $nameData['last_name'] = $user->staff->last_name;
                    $nameData['email'] = $user->staff->email;
                    $nameData['contact_number'] = $user->staff->contact_number;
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
                'email' => null,
                'contact_number' => null,
            ];

            if ($user->vendor) {
                $nameData['first_name'] = $user->vendor->first_name;
                $nameData['last_name'] = $user->vendor->last_name;
                $nameData['email'] = $user->vendor->email;
                $nameData['contact_number'] = $user->vendor->contact_number;
            } elseif ($user->staff) {
                $nameData['first_name'] = $user->staff->first_name;
                $nameData['last_name'] = $user->staff->last_name;
                $nameData['email'] = $user->staff->email;
                $nameData['contact_number'] = $user->staff->contact_number;
            }

            return array_merge($user->toArray(), $nameData);
        });

        $initialUsers->setCollection($transformedInitialUsers);

        return Inertia::render('Head/Manage-Users/Index', [
            'initialUsers' => $initialUsers,
        ]);
    }
}
