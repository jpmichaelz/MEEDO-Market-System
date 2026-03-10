<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

class NotificationController extends Controller
{
    /**
     * Get role-based notifications for the authenticated user
     */
    public function index(): JsonResponse
    {
        $user = Auth::user();
        $notifications = $this->getNotificationsByRole($user->role);
        
        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $this->getUnreadCount($user->role),
        ]);
    }

    /**
     * Get unread notifications count for the user role
     */
    public function unreadCount(): JsonResponse
    {
        $user = Auth::user();
        
        return response()->json([
            'count' => $this->getUnreadCount($user->role),
        ]);
    }

    // Ready-made notification messages for each role
    public function notifyVendorApproved($vendorName): void
    {
        $this->addNotification('vendor', [
            'id' => time() . rand(1000, 9999),
            'title' => 'Letter of Intent Approved!',
            'message' => "Congratulations {$vendorName}! Your letter of intent has been approved. You can now access the market system.",
            'time' => 'Just now',
            'type' => 'success',
            'read' => false,
        ]);
    }

    public function notifyVendorRejected($vendorName, $reason = null): void
    {
        $this->addNotification('vendor', [
            'id' => time() . rand(1000, 9999),
            'title' => 'Letter of Intent Rejected',
            'message' => "Hi {$vendorName}, your letter of intent was not approved." . ($reason ? " Reason: {$reason}" : " You may upload a new letter of intent for review."),
            'time' => 'Just now',
            'type' => 'error',
            'read' => false,
        ]);
    }

    public function notifyVendorPaymentDue($vendorName, $amount): void
    {
        $this->addNotification('vendor', [
            'id' => time() . rand(1000, 9999),
            'title' => 'Payment Reminder',
            'message' => "Hi {$vendorName}, your monthly rental payment of ₱{$amount} is due in 3 days. Please pay on time to avoid late fees.",
            'time' => 'Just now',
            'type' => 'payment',
            'read' => false,
        ]);
    }

    public function notifySupervisorNewVendor($vendorName): void
    {
        $this->addNotification('market_supervisor', [
            'id' => time() . rand(1000, 9999),
            'title' => 'New Vendor Application',
            'message' => "{$vendorName} has submitted a rental application for a food stall.",
            'time' => 'Just now',
            'type' => 'new',
            'read' => false,
        ]);
    }

    public function notifySupervisorPaymentReceived($vendorName): void
    {
        $this->addNotification('market_supervisor', [
            'id' => time() . rand(1000, 9999),
            'title' => 'Payment Received',
            'message' => "Monthly rental payment received from {$vendorName}.",
            'time' => 'Just now',
            'type' => 'payment',
            'read' => false,
        ]);
    }

    public function notifyHeadNewUser($userName): void
    {
        $this->addNotification('head', [
            'id' => time() . rand(1000, 9999),
            'title' => 'New User Registration',
            'message' => "A new market supervisor ({$userName}) has registered and is pending approval.",
            'time' => 'Just now',
            'type' => 'new',
            'read' => false,
        ]);
    }

    public function notifyRevenueClerkPaymentPending(): void
    {
        $this->addNotification('revenue_clerk_collector', [
            'id' => time() . rand(1000, 9999),
            'title' => 'Payment Processing Alert',
            'message' => "5 payments are pending processing for this month.",
            'time' => 'Just now',
            'type' => 'payment',
            'read' => false,
        ]);
    }

    /**
     * Add notification to session storage
     */
    private function addNotification($role, $notification): void
    {
        $roleValue = $role instanceof \App\Enums\UserRole ? $role->value : $role;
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
     * Get notifications based on user role
     */
    private function getNotificationsByRole(string|\App\Enums\UserRole $role): array
    {
        $user = Auth::user();
        if (!$user) return [];

        // Fetch real database notifications for this user
        $dbNotifications = $user->notifications()->take(20)->get()->map(function ($notification) {
            return [
                'id' => $notification->id,
                'title' => $notification->data['title'] ?? 'Notification',
                'message' => $notification->data['message'] ?? '',
                'time' => $notification->created_at->diffForHumans(),
                'type' => $notification->data['type'] ?? 'system',
                'read' => !is_null($notification->read_at),
            ];
        })->toArray();

        // Convert enum to string if needed
        $roleValue = $role instanceof \App\Enums\UserRole ? $role->value : $role;

        switch ($roleValue) {
            case 'vendor':
                $staticNotifications = [
                    [
                        'id' => uniqid(),
                        'title' => 'Payment Reminder',
                        'message' => 'Your monthly rental payment is due in 3 days. Please pay on time to avoid late fees.',
                        'time' => '2 hours ago',
                        'type' => 'payment',
                        'read' => false,
                    ],
                    [
                        'id' => uniqid(),
                        'title' => 'Market Update',
                        'message' => 'New market policies have been updated. Please review the changes.',
                        'time' => 'Yesterday',
                        'type' => 'system',
                        'read' => true,
                    ]
                ];
                return array_merge($dbNotifications, $staticNotifications);

            case 'market_supervisor':
                $staticNotifications = [
                    [
                        'id' => uniqid(),
                        'title' => 'System Update',
                        'message' => 'Market management system has been updated to version 2.1.0.',
                        'time' => 'Yesterday',
                        'type' => 'system',
                        'read' => true,
                    ]
                ];
                return array_merge($dbNotifications, $staticNotifications);

            case 'head':
                $staticNotifications = [
                    [
                        'id' => uniqid(),
                        'title' => 'System Maintenance',
                        'message' => 'Scheduled system maintenance will occur this weekend from 2AM to 6AM.',
                        'time' => '3 hours ago',
                        'type' => 'system',
                        'read' => false,
                    ]
                ];
                return array_merge($dbNotifications, $staticNotifications);

            case 'revenue_clerk_collector':
                $staticNotifications = [
                    [
                        'id' => uniqid(),
                        'title' => 'Payment Processing Alert',
                        'message' => '5 payments are pending processing for this month.',
                        'time' => '1 hour ago',
                        'type' => 'payment',
                        'read' => false,
                    ]
                ];
                return array_merge($dbNotifications, $staticNotifications);

            default:
                return $dbNotifications;
        }
    }

    /**
     * Get unread count based on user role
     */
    private function getUnreadCount(string|\App\Enums\UserRole $role): int
    {
        $user = Auth::user();
        return $user ? $user->unreadNotifications()->count() : 0;
    }

    /**
     * Mark notification as read
     */
    public function markAsRead($notificationId): JsonResponse
    {
        $user = Auth::user();
        if ($user) {
            $notification = $user->notifications()->find($notificationId);
            if ($notification) {
                $notification->markAsRead();
            }
        }
        return response()->json(['success' => true]);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead(): JsonResponse
    {
        $user = Auth::user();
        if ($user) {
            $user->unreadNotifications->markAsRead();
        }
        return response()->json(['success' => true]);
    }
}
