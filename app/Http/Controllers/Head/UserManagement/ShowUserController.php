<?php

namespace App\Http\Controllers\Head\UserManagement;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Http\Request;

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
}
