<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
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

        $logs = $this->getRecentLogs($userRole);
        $filters = $this->getFilterOptions($userRole);

        return Inertia::render('ActivityLogs/Index', [
            'logs' => $logs,
            'filters' => $filters,
            'permissions' => [
                'can_view_all' => $userRole === UserRole::HEAD,
                'can_export' => in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]),
                'can_clear_logs' => in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]),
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

        $logs = $this->getRecentLogs($userRole);
        $filters = $this->getFilterOptions($userRole);

        // Archived vendor contact details are only for roles that can manage archives
        $canViewArchivedVendors = in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]);

        $archivedVendors = ! $canViewArchivedVendors ? collect() : User::onlyTrashed()
            ->with([
                'vendor' => fn ($q) => $q->withTrashed()->with([
                    'stallRentals' => fn ($sq) => $sq->withTrashed()->with('stall.establishment'),
                ]),
            ])
            ->where('role', UserRole::VENDOR)
            ->latest('deleted_at')
            ->get()
            ->map(function ($u) {
                $vendor = $u->vendor;
                $allRentals = $vendor?->stallRentals ?? collect();
                $stallNumbers = $allRentals->map(fn ($r) => $r->stall?->stall_number)->filter()->unique()->values()->all();

                return [
                    'user_id' => $u->user_id,
                    'username' => $u->username,
                    'vendor_id' => $vendor?->vendor_id,
                    'first_name' => $vendor?->first_name ?? '',
                    'last_name' => $vendor?->last_name ?? '',
                    'full_name' => trim(($vendor?->first_name ?? '').' '.($vendor?->last_name ?? '')) ?: $u->username,
                    'email' => $vendor?->email ?? $u->email,
                    'contact_number' => $vendor?->contact_number,
                    'stalls' => $stallNumbers,
                    'rentals_count' => $allRentals->count(),
                    'deleted_at' => $u->deleted_at ? $u->deleted_at->format('M j, Y g:i A') : null,
                    'deleted_at_raw' => $u->deleted_at?->toISOString(),
                ];
            });

        return Inertia::render('Archive/Index', [
            'logs' => fn () => $logs,
            'archivedVendors' => fn () => $archivedVendors,
            'filters' => $filters,
            'permissions' => [
                'can_view_all' => $userRole === UserRole::HEAD,
                'can_export' => in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]),
                'can_clear_logs' => in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]),
                'can_restore_vendors' => in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]),
                'can_delete_vendors' => in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR]),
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
                'created_at' => $log->created_at?->toIso8601String(),
                'action_badge_color' => $log->action_badge_color,
                'is_critical' => in_array($log->action, ['delete', 'update']),
            ];
        });

        return response()->json($logs);
    }

    /**
     * Export activity logs to CSV/Excel.
     */
    public function export(Request $request): \Symfony\Component\HttpFoundation\Response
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
     * Clear / permanently delete activity logs.
     */
    public function clear(Request $request): JsonResponse
    {
        $user = $request->user();
        $userRole = is_string($user->role) ? UserRole::from($user->role) : $user->role;

        // Head and Market Supervisor roles can clear logs
        if (! in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR])) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $logId = $request->input('log_id');
        if ($logId) {
            $log = ActivityLog::find($logId);
            if ($log) {
                $log->delete();
                $this->clearActivityLogCaches();

                return response()->json([
                    'message' => 'Activity log entry permanently deleted.',
                ]);
            }

            return response()->json(['error' => 'Log record not found.'], 404);
        }

        $scope = $request->input('scope');
        $all = $request->boolean('all');

        if ($all || $scope === 'all') {
            $deletedCount = ActivityLog::query()->delete();
            $this->clearActivityLogCaches();

            return response()->json([
                'message' => "Permanently deleted all {$deletedCount} activity & archive log entries.",
            ]);
        }

        $days = $request->input('days');
        if ($days !== null && (int) $days > 0) {
            $cutoffDate = now()->subDays((int) $days);
            $deletedCount = ActivityLog::where('created_at', '<', $cutoffDate)->delete();
            $this->clearActivityLogCaches();

            return response()->json([
                'message' => "Permanently deleted {$deletedCount} log entries older than {$days} days.",
            ]);
        }

        $months = $request->input('months', 6);
        $cutoffDate = now()->subMonths((int) $months);

        $deletedCount = ActivityLog::where('created_at', '<', $cutoffDate)->delete();
        $this->clearActivityLogCaches();

        return response()->json([
            'message' => "Permanently deleted {$deletedCount} activity logs older than {$months} months.",
        ]);
    }

    /**
     * Invalidate cached logs and filter options across all roles.
     */
    private function clearActivityLogCaches(): void
    {
        $userIds = User::pluck('user_id');

        foreach (UserRole::cases() as $role) {
            foreach ($userIds as $id) {
                Cache::forget("activity_logs_latest_50_{$role->value}_u{$id}");
                Cache::forget("activity_log_filter_options_{$role->value}_u{$id}");
            }
        }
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
        $cacheKey = 'activity_log_filter_options_'.$userRole->value.'_u'.auth()->id();

        return Cache::remember($cacheKey, 300, function () use ($userRole) {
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

            if (! in_array($userRole, [UserRole::HEAD, UserRole::SUPERVISOR])) {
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
        });
    }

    /**
     * Get recent 50 activity logs, cached for 60 seconds.
     * Shared between index and archive pages to eliminate duplicate queries.
     *
     * @return Collection<int, ActivityLog>
     */
    protected function getRecentLogs(UserRole $userRole)
    {
        $cacheKey = "activity_logs_latest_50_{$userRole->value}_u".auth()->id();

        return Cache::remember($cacheKey, 60, function () use ($userRole) {
            return ActivityLog::select([
                'id',
                'user_id',
                'action',
                'subject_type',
                'subject_id',
                'description',
                'user_agent',
                'created_at',
                'updated_at',
            ])
                ->with(['user:user_id,username,role'])
                ->forUserRole($userRole)
                ->latest('created_at')
                ->take(50)
                ->get();
        });
    }
}
