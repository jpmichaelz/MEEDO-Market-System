<?php

namespace App\Http\Controllers\Head;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Enums\UserRole;

class DeleteUserController extends Controller
{
    /**
     * Remove the specified user from storage.
     */
    public function destroy(User $user)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        $user->delete();

        return redirect()->route('head.manage-users')->with('success', 'User Deleted successfully');
    }
}
