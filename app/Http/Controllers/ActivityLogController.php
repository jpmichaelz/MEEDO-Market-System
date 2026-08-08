<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    /**
     * Display the activity logs page.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $userRole = is_string($user->role) ? UserRole::from($user->role) : $user->role;

        // Build query with role-based filtering
        $query = ActivityLog::with(['user'])
            ->forUserRole($userRole)
            ->latest('created_at');

        // Apply filters
        $query = $this->applyFilters($query, $request);

        // Get filter options BEFORE pagination
        $filters = $this->getFilterOptions($userRole);

        // Get paginated results
        $logs = $query->paginate(20)->withQueryString();

        return Inertia::render('ActivityLogs/Index', [
            'logs' => $logs,
            'filters' => $filters,
            'currentFilters' => $request->only([
                'action', 'subject_type', 'user_id', 'start_date', 'end_date', 'search',
            ]),
            'permissions' => [
                'can_view_all' => $userRole === UserRole::HEAD,
                'can_export' => in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]),
                'can_clear_logs' => $userRole === UserRole::HEAD,
            ],
        ]);
    }

    /**
     * Display the dedicated archive repository page.
     */
    public function archive(Request $request): Response
    {
        $user = $request->user();
        $userRole = is_string($user->role) ? UserRole::from($user->role) : $user->role;

        $query = ActivityLog::with(['user'])
            ->forUserRole($userRole)
            ->latest('created_at');

        $query = $this->applyFilters($query, $request);

        // Get filter options BEFORE pagination
        $filters = $this->getFilterOptions($userRole);

        $logs = $query->paginate(20)->withQueryString();

        return Inertia::render('Archive/Index', [
            'logs' => $logs,
            'filters' => $filters,
            'currentFilters' => $request->only([
                'action', 'subject_type', 'user_id', 'start_date', 'end_date', 'search',
            ]),
            'permissions' => [
                'can_view_all' => $userRole === UserRole::HEAD,
                'can_export' => in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]),
                'can_clear_logs' => $userRole === UserRole::HEAD,
            ],
        ]);
    }

    /**
     * Get recent activities for dashboard widget.
     */
    public function recent(Request $request): JsonResponse
    {
        $user = $request->user();
        $userRole = is_string($user->role) ? UserRole::from($user->role) : $user->role;

        $logs = ActivityLog::with(['user'])
            ->forUserRole($userRole)
            ->latest('created_at')
            ->take(10)
            ->get();

        $logs = $logs->map(function ($log) {
            // Handle null user relationship
            $userData = $log->user ? [
                'user_id' => $log->user->user_id,
                'username' => $log->user->username,
            ] : [
                'user_id' => null,
                'username' => 'Unknown',
            ];

            return [
                'id' => $log->id,
                'action' => $log->action,
                'formatted_action' => $log->formatted_action,
                'description' => $log->description,
                'subject_name' => $log->subject_name,
                'user' => $userData,
                'created_at' => $log->created_at->format('M j, Y g:i A'),
                'action_badge_color' => $log->action_badge_color,
                'is_critical' => in_array($log->action, ['delete', 'update']),
            ];
        });

        return response()->json($logs);
    }

    /**
     * Export activity logs to CSV/Excel.
     */
    public function export(Request $request): JsonResponse
    {
        $user = $request->user();
        $userRole = is_string($user->role) ? UserRole::from($user->role) : $user->role;

        // Check export permissions
        if (! in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR])) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $query = ActivityLog::with(['user'])
            ->forUserRole($userRole)
            ->latest('created_at');

        // Apply filters
        $query = $this->applyFilters($query, $request);

        $logs = $query->get();

        // Generate CSV content
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="activity_logs_'.now()->format('Y-m-d').'.csv"',
        ];

        $callback = function () use ($logs) {
            $file = fopen('php://output', 'w');

            // CSV headers
            fputcsv($file, [
                'ID', 'User', 'Action', 'Subject Type', 'Subject ID',
                'Description', 'User Agent', 'Created At',
            ]);

            // CSV data
            foreach ($logs as $log) {
                fputcsv($file, [
                    $log->id,
                    $log->user?->username ?? 'N/A',
                    $log->formatted_action,
                    $log->subject_name ?? 'N/A',
                    $log->subject_id ?? 'N/A',
                    $log->description,
                    $log->user_agent,
                    $log->created_at->format('Y-m-d H:i:s'),
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Clear old activity logs.
     */
    public function clear(Request $request): JsonResponse
    {
        $user = $request->user();
        $userRole = is_string($user->role) ? UserRole::from($user->role) : $user->role;

        // Only Head role can clear logs
        if ($userRole !== UserRole::HEAD) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $months = $request->input('months', 6); // Default to 6 months
        $cutoffDate = now()->subMonths($months);

        $deletedCount = ActivityLog::where('created_at', '<', $cutoffDate)->delete();

        return response()->json([
            'message' => "Deleted {$deletedCount} activity logs older than {$months} months",
        ]);
    }

    /**
     * Apply filters to the query.
     */
    private function applyFilters($query, Request $request)
    {
        // Filter by action
        if ($request->filled('action')) {
            $query->byAction($request->input('action'));
        }

        // Filter by subject type
        if ($request->filled('subject_type')) {
            $query->bySubjectType($request->input('subject_type'));
        }

        // Filter by user
        if ($request->filled('user_id')) {
            $query->byUser($request->input('user_id'));
        }

        // Filter by date range
        if ($request->filled('start_date') || $request->filled('end_date')) {
            $query->byDateRange(
                $request->input('start_date'),
                $request->input('end_date')
            );
        }

        // Search description
        if ($request->filled('search')) {
            $query->searchDescription($request->input('search'));
        }

        return $query;
    }

    /**
     * Get filter options for the frontend.
     */
    private function getFilterOptions(UserRole $userRole): array
    {
        $baseQuery = ActivityLog::forUserRole($userRole);

        // Get available actions
        $actions = $baseQuery->clone()
            ->select('action')
            ->distinct()
            ->pluck('action')
            ->mapWithKeys(function ($action) {
                return [$action => ucfirst($action)];
            })
            ->toArray();

        // Get available subject types
        $subjectTypes = $baseQuery->clone()
            ->select('subject_type')
            ->whereNotNull('subject_type')
            ->distinct()
            ->pluck('subject_type')
            ->map(function ($type) {
                return [
                    'value' => $type,
                    'label' => class_basename($type),
                ];
            })
            ->toArray();

        // Get available users (limited based on role)
        $usersQuery = User::query();

        if ($userRole === UserRole::VENDOR) {
            $usersQuery->where('user_id', auth()->id());
        }

        $users = $usersQuery
            ->select('user_id', 'username', 'role')
            ->orderBy('username')
            ->get()
            ->map(function ($user) {
                return [
                    'value' => $user->user_id,
                    'label' => $user->username.' ('.ucfirst(is_string($user->role) ? $user->role : $user->role->value).')',
                ];
            })
            ->toArray();

        return [
            'actions' => $actions,
            'subject_types' => $subjectTypes,
            'users' => $users,
        ];
    }
}
