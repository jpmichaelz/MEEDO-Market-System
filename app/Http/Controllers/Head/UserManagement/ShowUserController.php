<?php

namespace App\Http\Controllers\Head\UserManagement;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ShowUserController extends Controller
{
    /**
     * Display the specified user.
     */
    public function __invoke(string $id)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        $user = User::with('vendor', 'staff')->findOrFail($id);

        return response()->json($user);
    }

    /**
     * Return privileged, sensitive user details after verifying Head administrator password.
     */
    public function privilegedDetails(Request $request, string $id)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            return response()->json(['error' => 'Unauthorized action.'], 403);
        }

        $request->validate([
            'head_password' => ['required', 'string'],
        ]);

        if (! Hash::check($request->head_password, $auth->password)) {
            return response()->json([
                'message' => 'Incorrect Head administrator password.',
                'errors' => ['head_password' => ['Incorrect Head administrator password. Access denied.']],
            ], 422);
        }

        $user = User::with(['vendor', 'staff'])->findOrFail($id);

        $recentLogs = ActivityLog::where('user_id', $user->user_id)
            ->orWhere(function ($q) use ($user) {
                $q->where('subject_type', User::class)
                    ->where('subject_id', $user->user_id);
            })
            ->latest('created_at')
            ->limit(5)
            ->get(['action', 'description', 'ip_address', 'created_at']);

        $roleValue = $user->role instanceof \BackedEnum ? $user->role->value : (string) $user->role;

        return response()->json([
            'user_id' => $user->user_id,
            'username' => $user->username,
            'role' => $roleValue,
            'first_name' => $user->staff?->first_name ?? $user->vendor?->first_name ?? 'N/A',
            'last_name' => $user->staff?->last_name ?? $user->vendor?->last_name ?? 'N/A',
            'email' => $user->staff?->email ?? $user->vendor?->email ?? 'N/A',
            'contact_number' => $user->staff?->contact_number ?? $user->vendor?->contact_number ?? 'N/A',
            'employment_status' => $user->staff?->employment_status ?? $user->vendor?->account_status ?? 'active',
            'position' => $user->staff?->position ?? ($user->vendor ? 'Market Vendor' : 'N/A'),
            'email_verified_at' => $user->email_verified_at ? (string) $user->email_verified_at : null,
            'two_factor_enabled' => ! empty($user->two_factor_confirmed_at),
            'must_change_password' => (bool) $user->must_change_password,
            'created_at' => $user->created_at ? (string) $user->created_at : null,
            'updated_at' => $user->updated_at ? (string) $user->updated_at : null,
            'recent_logs' => $recentLogs,
        ]);
    }
}
