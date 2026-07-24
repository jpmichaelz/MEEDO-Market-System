<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Vendor;
use App\Notifications\SystemAlertNotification;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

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

        $filters = [
            'type' => $request->get('type'),
            'read' => $request->get('read'),
            'date_from' => $request->get('date_from'),
            'date_to' => $request->get('date_to'),
        ];

        // Remove null filters
        $filters = array_filter($filters, fn ($value) => $value !== null);

        $limit = min($request->get('limit', 20), 50); // Max 50 notifications
        $dbNotifications = $this->notificationService->getUserNotifications($user, $limit, $filters);

        // Transform database notifications for frontend
        $transformedDbNotifications = $dbNotifications->map(function ($notification) {
            $data = $notification->data;

            return [
                'id' => $notification->id,
                'type' => $notification->type,
                'title' => $data['title'] ?? 'Notification',
                'message' => $data['message'] ?? 'You have a new notification.',
                'icon' => $data['icon'] ?? 'bell',
                'url' => $data['url'] ?? null,
                'priority' => $data['priority'] ?? 'normal',
                'read' => ! is_null($notification->read_at),
                'time' => $notification->created_at->diffForHumans(),
                'created_at' => $notification->created_at->toISOString(),
            ];
        });

        return response()->json([
            'notifications' => $transformedDbNotifications,
            'unread_count' => $this->notificationService->getUnreadCount($user),
            'total' => $transformedDbNotifications->count(),
        ]);
    }

    /**
     * Get unread notifications count for the user role
     */
    public function unreadCount(): JsonResponse
    {
        $user = Auth::user();

        return response()->json([
            'unread_count' => $this->notificationService->getUnreadCount($user),
        ]);
    }

    // Ready-made notification messages using NotificationService
    public function notifyVendorApproved($vendorName): void
    {
        $this->notificationService->sendSystemAlert([
            'title' => 'Letter of Intent Approved!',
            'message' => "Congratulations {$vendorName}! Your letter of intent has been approved. You can now access the market system.",
            'icon' => 'check-circle',
            'priority' => 'high',
            'target_roles' => ['vendor'],
        ]);
    }

    public function notifyVendorRejected($vendorName, $reason = null): void
    {
        $this->notificationService->sendSystemAlert([
            'title' => 'Letter of Intent Rejected',
            'message' => "Hi {$vendorName}, your letter of intent was not approved.".($reason ? " Reason: {$reason}" : ' You may upload a new letter of intent for review.'),
            'icon' => 'x-circle',
            'priority' => 'high',
            'target_roles' => ['vendor'],
        ]);
    }

    public function notifyVendorPaymentDue($vendorName, $amount): void
    {
        $this->notificationService->sendSystemAlert([
            'title' => 'Payment Reminder',
            'message' => "Hi {$vendorName}, your monthly rental payment of ₱{$amount} is due in 3 days. Please pay on time to avoid late fees.",
            'icon' => 'credit-card',
            'priority' => 'normal',
            'target_roles' => ['vendor'],
        ]);
    }

    public function notifySupervisorNewVendor($vendorName): void
    {
        $this->notificationService->sendSystemAlert([
            'title' => 'New Vendor Application',
            'message' => "{$vendorName} has submitted a rental application for a food stall.",
            'icon' => 'user-plus',
            'priority' => 'normal',
            'target_roles' => ['market_supervisor'],
        ]);
    }

    public function notifySupervisorPaymentReceived($vendorName): void
    {
        $this->notificationService->sendSystemAlert([
            'title' => 'Payment Received',
            'message' => "Monthly rental payment received from {$vendorName}.",
            'icon' => 'check-circle',
            'priority' => 'low',
            'target_roles' => ['market_supervisor'],
        ]);
    }

    public function notifyHeadNewUser($userName): void
    {
        $this->notificationService->sendSystemAlert([
            'title' => 'New User Registration',
            'message' => "A new market supervisor ({$userName}) has registered and is pending approval.",
            'icon' => 'user-plus',
            'priority' => 'normal',
            'target_roles' => ['head'],
        ]);
    }

    public function notifyRevenueClerkPaymentPending(): void
    {
        $this->notificationService->sendSystemAlert([
            'title' => 'Payment Processing Alert',
            'message' => '5 payments are pending processing for this month.',
            'icon' => 'alert-triangle',
            'priority' => 'high',
            'target_roles' => ['revenue_clerk_collector'],
        ]);
    }

    /**
     * Add notification to session storage
     */
    private function addNotification($role, $notification): void
    {
        $roleValue = $role instanceof UserRole ? $role->value : $role;
        $sessionKey = "notifications_{$roleValue}";
        $notifications = Session::get($sessionKey, []);

        // Add new notification at the beginning
        array_unshift($notifications, $notification);

        // Keep only the latest 20 notifications
        $notifications = array_slice($notifications, 0, 20);

        Session::put($sessionKey, $notifications);
        Session::save();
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
     * Create a test notification (for development/testing)
     */
    public function createTest(Request $request): JsonResponse
    {
        $request->validate([
            'type' => 'required|string|in:OrderCreated,ReservationUpdated,SystemAlert',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:500',
        ]);

        $user = Auth::user();

        $notificationData = [
            'title' => $request->get('title'),
            'message' => $request->get('message'),
            'icon' => $request->get('icon', 'bell'),
            'url' => $request->get('url'),
            'priority' => $request->get('priority', 'normal'),
        ];

        switch ($request->get('type')) {
            case 'OrderCreated':
                $this->notificationService->sendOrderCreated(array_merge($notificationData, [
                    'order_number' => 'TEST-'.time(),
                    'customer_name' => $user->username,
                ]));
                break;
            case 'ReservationUpdated':
                $this->notificationService->sendReservationUpdated(array_merge($notificationData, [
                    'stall_number' => 'T-99',
                    'status' => 'updated',
                    'vendor_name' => $user->username,
                ]));
                break;
            case 'SystemAlert':
                $this->notificationService->sendSystemAlert(array_merge($notificationData, [
                    'target_roles' => [$user->role],
                ]));
                break;
        }

        return response()->json([
            'message' => 'Test notification created',
        ]);
    }

    /**
     * Send notification to specific vendor.
     */
    public function sendVendorNotification(Request $request)
    {
        $authUser = Auth::user();
        if (! $authUser || ! in_array($authUser->role, [UserRole::SUPERVISOR, UserRole::HEAD])) {
            return response()->json(['error' => 'Unauthorized action.'], 403);
        }

        $validated = $request->validate([
            'application_id' => 'required|integer',
            'vendor_id' => 'required|integer',
            'type' => 'required|string',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:500',
        ]);

        try {
            // Get vendor user
            $vendor = Vendor::where('vendor_id', $validated['vendor_id'])->first();
            if (! $vendor) {
                \Log::error('Vendor not found', ['vendor_id' => $validated['vendor_id']]);

                return response()->json(['error' => 'Vendor not found'], 404);
            }

            // Get the user associated with this vendor
            $user = $vendor->user;
            if (! $user) {
                \Log::error('User not found for vendor', ['vendor_id' => $validated['vendor_id']]);

                return response()->json(['error' => 'User not found for vendor'], 404);
            }

            \Log::info('Creating notification for user', [
                'user_id' => $user->user_id,
                'vendor_id' => $validated['vendor_id'],
                'notification_data' => $validated,
            ]);

            // Create notification
            $notification = new SystemAlertNotification([
                'title' => $validated['title'],
                'message' => $validated['message'],
                'type' => $validated['type'],
                'icon' => 'check-circle',
                'priority' => 'high',
                'url' => '/vendor/rental-applications',
            ]);

            // Send notification to vendor user
            $user->notify($notification);

            // Debug: Check if notification was actually saved
            $savedNotifications = $user->notifications()->latest()->get();
            \Log::info('Notification save attempt', [
                'user_id' => $user->user_id,
                'notification_count' => $savedNotifications->count(),
                'latest_notification' => $savedNotifications->first()?->data,
            ]);

            \Log::info('Notification sent successfully', [
                'user_id' => $user->user_id,
                'notification_type' => get_class($notification),
            ]);

            return response()->json(['success' => 'Notification sent to vendor']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to send notification'], 500);
        }
    }
}
