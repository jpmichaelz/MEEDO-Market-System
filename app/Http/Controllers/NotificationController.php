<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Vendor;
use App\Notifications\BaseNotification;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    /**
     * Get role-based notifications for the authenticated user
     */
    public function index(Request $request): JsonResponse
    {
        $user = Auth::user();

        if (! $user) {
            return response()->json([
                'notifications' => [],
                'unread_count' => 0,
                'total' => 0,
            ], 401);
        }

        $filters = [
            'type' => $request->get('type'),
            'read' => $request->get('read'),
            'origin_role' => $request->get('origin_role'),
        ];

        // Remove null filters
        $filters = array_filter($filters, fn ($value) => $value !== null);

        $limit = min((int) $request->get('limit', 20), 50); // Max 50 notifications
        $dbNotifications = $this->notificationService->getUserNotifications($user, $limit, $filters);

        // Transform database notifications for frontend
        $transformedDbNotifications = $dbNotifications->map(function ($notification) {
            $data = is_array($notification->data)
                ? $notification->data
                : (json_decode($notification->data ?? '', true) ?: []);

            return [
                'id' => $notification->id,
                'type' => $notification->type,
                'title' => $data['title'] ?? 'Notification',
                'message' => $data['message'] ?? 'You have a ne w notification.',
                'icon' => $data['icon'] ?? 'bell',
                'url' => isset($data['url'])
                    ? strtr($data['url'], [
                        '/vendor/payments' => '/vendor/payment-history',
                        '/vendor/letter-of-intent' => '/vendor/documents',
                        '/vendor/stalls' => '/vendor/mystall',
                        '/vendor/rental-applications' => '/vendor/rental-application',
                    ])
                    : null,
                'priority' => $data['priority'] ?? 'normal',
                'origin_role' => $notification->origin_role ?? ($data['origin_role'] ?? null),
                'vendor_id' => $data['vendor_id'] ?? null,
                'rental_id' => $data['rental_id'] ?? null,
                'read' => ! is_null($notification->read_at),
                'time' => $notification->created_at ? $notification->created_at->diffForHumans() : 'Just now',
                'created_at' => $notification->created_at ? $notification->created_at->toISOString() : null,
            ];
        });

        return response()->json([
            'notifications' => $transformedDbNotifications,
            'unread_count' => $this->notificationService->getUnreadCount($user),
            'total' => $transformedDbNotifications->count(),
        ]);
    }

    /**
     * Get unread notifications count for the user.
     * Cache-Control: private allows the browser to cache the response for 30 s,
     * eliminating redundant round-trips when tab focus + polling fire close together.
     */
    public function unreadCount(): JsonResponse
    {
        $user = Auth::user();

        if (! $user) {
            return response()->json([
                'unread_count' => 0,
            ], 401);
        }

        $count = $this->notificationService->getUnreadCount($user);

        return response()->json(['unread_count' => $count])
            ->header('Cache-Control', 'private, max-age=30')
            ->header('ETag', '"notif-count-'.$user->user_id.'-'.$count.'"');
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(Request $request, string $id): JsonResponse
    {
        $success = $this->notificationService->markAsRead($id, Auth::user());

        if (! $success) {
            return response()->json([
                'message' => 'Notification not found or already read',
            ], 404);
        }

        return response()->json([
            'message' => 'Notification marked as read',
            'unread_count' => $this->notificationService->getUnreadCount(Auth::user()),
        ]);
    }

    /**
     * Mark all notifications as read for the authenticated user
     */
    public function markAllAsRead(): JsonResponse
    {
        $user = Auth::user();
        $markedCount = $this->notificationService->markAllAsRead($user);

        return response()->json([
            'message' => 'All notifications marked as read',
            'marked_count' => $markedCount,
            'unread_count' => 0,
        ]);
    }

    /**
     * Delete a notification
     */
    public function delete(Request $request, string $id): JsonResponse
    {
        $user = Auth::user();
        $notification = $user->notifications()->where('id', $id)->first();

        if (! $notification) {
            return response()->json([
                'message' => 'Notification not found',
            ], 404);
        }

        $notification->delete();

        return response()->json([
            'message' => 'Notification deleted',
            'unread_count' => $this->notificationService->getUnreadCount($user),
        ]);
    }

    /**
     * Send direct notification to specific vendor (for supervisor actions).
     */
    public function sendVendorNotification(Request $request): JsonResponse
    {
        $authUser = Auth::user();
        if (! $authUser || ! in_array($authUser->role, [UserRole::SUPERVISOR, UserRole::HEAD])) {
            return response()->json(['error' => 'Unauthorized action.'], 403);
        }

        $validated = $request->validate([
            'vendor_id' => 'required|integer',
            'type' => 'required|string',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:500',
            'url' => 'nullable|string',
        ]);

        try {
            $vendor = Vendor::where('vendor_id', $validated['vendor_id'])->first();
            if (! $vendor || ! $vendor->user) {
                return response()->json(['error' => 'Vendor or associated user not found'], 404);
            }

            $notification = new BaseNotification($validated['type'], [
                'title' => $validated['title'],
                'message' => $validated['message'],
                'origin_role' => 'market_supervisor',
                'icon' => 'bell',
                'priority' => 'high',
                'url' => $validated['url'] ?? '/vendor/dashboard',
            ]);

            $this->notificationService->send($notification, $vendor->user);

            return response()->json(['success' => 'Notification sent to vendor']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to send notification'], 500);
        }
    }
}
