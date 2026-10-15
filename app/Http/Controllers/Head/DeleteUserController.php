<?php

namespace App\Http\Controllers\Head;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DeleteUserController extends Controller
{
    /**
     * Remove the specified user from storage.
     */
    public function destroy(Request $request, $user_id)
    {
        // Find the user by user_id
        $user = User::findOrFail($user_id);

        \Log::info('DeleteUserController::destroy called', [
            'user_id' => $user->user_id,
            'user_role' => $user->role,
            'auth_user_id' => auth()->id(),
            'expects_json' => $request->expectsJson(),
        ]);

        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            \Log::warning('Unauthorized delete attempt', [
                'auth_role' => $auth->role,
                'target_user_id' => $user->user_id,
            ]);

            if ($request->expectsJson()) {
                return response()->json(['error' => 'Unauthorized action.'], 403);
            }
            abort(403, 'Unauthorized action.');
        }

        // Prevent deleting yourself
        if ($auth->user_id === $user->user_id) {
            \Log::warning('Attempted self-deletion', ['user_id' => $user->user_id]);

            if ($request->expectsJson()) {
                return response()->json(['error' => 'You cannot delete your own account.'], 403);
            }

            return back()->with('error', 'You cannot delete your own account.');
        }

        try {
            \Log::info('Starting user deletion process', ['user_id' => $user->user_id]);

            DB::beginTransaction();

            // Delete related vendor record if exists
            if ($user->vendor) {
                \Log::info('Deleting related vendor record', ['vendor_id' => $user->vendor->vendor_id]);
                $user->vendor->delete();
            }

            // Delete related staff record if exists
            if ($user->staff) {
                \Log::info('Deleting related staff record', ['staff_id' => $user->staff->staff_id]);
                $user->staff->delete();
            }

            // Delete the user
            \Log::info('Deleting user record', ['user_id' => $user->user_id]);
            $user->delete();

            ActivityLogger::log(
                action: 'delete',
                subjectType: User::class,
                subjectId: $user->user_id,
                description: "Archived user account {$user->username} (User #{$user->user_id})",
                user: $auth
            );

            DB::commit();

            \Log::info('User deleted successfully', ['user_id' => $user->user_id]);

            if ($request->expectsJson()) {
                return response()->json(['message' => 'User deleted successfully']);
            }

            return back()->with('success', 'User deleted successfully');
        } catch (\Exception $e) {
            DB::rollBack();

            \Log::error('Failed to delete user: '.$e->getMessage(), [
                'user_id' => $user->user_id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            if ($request->expectsJson()) {
                return response()->json(['error' => 'Failed to delete user: '.$e->getMessage()], 500);
            }

            return back()->with('error', 'Failed to delete user. Please check logs for details.');
        }
    }

    /**
     * Restore a soft-deleted user.
     */
    public function restore(Request $request, $user_id)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'Unauthorized action.'], 403);
            }
            abort(403, 'Unauthorized action.');
        }

        $user = User::onlyTrashed()->findOrFail($user_id);

        try {
            DB::beginTransaction();

            $user->restore();

            if ($user->vendor) {
                $user->vendor->restore();
            }

            if ($user->staff) {
                $user->staff->restore();
            }

            ActivityLogger::log(
                action: 'update',
                subjectType: User::class,
                subjectId: $user->user_id,
                description: "Restored user account {$user->username} (User #{$user->user_id})",
                user: $auth
            );

            DB::commit();

            if ($request->expectsJson()) {
                return response()->json(['message' => 'User restored successfully.']);
            }

            return back()->with('success', 'User restored successfully.');
        } catch (\Exception $e) {
            DB::rollBack();

            if ($request->expectsJson()) {
                return response()->json(['error' => 'Failed to restore user: '.$e->getMessage()], 500);
            }

            return back()->with('error', 'Failed to restore user.');
        }
    }

    /**
     * Permanently delete a user (Hard delete).
     */
    public function forceDelete(Request $request, $user_id)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'Unauthorized action.'], 403);
            }
            abort(403, 'Unauthorized action.');
        }

        $user = User::withTrashed()->findOrFail($user_id);

        if ($auth->user_id === $user->user_id) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'You cannot permanently delete your own account.'], 403);
            }

            return back()->with('error', 'You cannot permanently delete your own account.');
        }

        $username = $user->username;
        $userId = $user->user_id;

        try {
            DB::beginTransaction();

            if ($user->vendor) {
                $user->vendor->forceDelete();
            }

            if ($user->staff) {
                $user->staff->forceDelete();
            }

            $user->forceDelete();

            ActivityLogger::log(
                action: 'delete',
                subjectType: User::class,
                subjectId: $userId,
                description: "Permanently purged user account {$username} (User #{$userId})",
                user: $auth
            );

            DB::commit();

            if ($request->expectsJson()) {
                return response()->json(['message' => 'User permanently deleted.']);
            }

            return back()->with('success', 'User permanently deleted.');
        } catch (\Exception $e) {
            DB::rollBack();

            if ($request->expectsJson()) {
                return response()->json(['error' => 'Failed to permanently delete user: '.$e->getMessage()], 500);
            }

            return back()->with('error', 'Failed to permanently delete user.');
        }
    }
}
