<?php

use App\Models\User;
use App\Services\NotificationService;
use App\Notifications\SystemAlertNotification;
use App\Notifications\OrderCreatedNotification;
use App\Enums\UserRole;

test('notification service can send system alert to specific roles', function () {
    $head = User::factory()->create(['role' => UserRole::HEAD->value]);
    $supervisor = User::factory()->create(['role' => UserRole::SUPERVISOR->value]);
    $vendor = User::factory()->create(['role' => UserRole::VENDOR->value]);

    $notificationService = new NotificationService();
    
    $notificationService->sendSystemAlert([
        'title' => 'Test Alert',
        'message' => 'This is a test alert',
        'target_roles' => ['head', 'market_supervisor'],
    ]);

    expect($head->notifications()->count())->toBe(1);
    expect($supervisor->notifications()->count())->toBe(1);
    expect($vendor->notifications()->count())->toBe(0);
});

test('notification service can send order created notification', function () {
    $head = User::factory()->create(['role' => UserRole::HEAD->value]);
    $supervisor = User::factory()->create(['role' => UserRole::SUPERVISOR->value]);
    $vendor = User::factory()->create(['role' => UserRole::VENDOR->value]);

    $notificationService = new NotificationService();
    
    $notificationService->sendOrderCreated([
        'order_number' => 'TEST-123',
        'customer_name' => 'Test Customer',
    ]);

    expect($head->notifications()->count())->toBe(1);
    expect($supervisor->notifications()->count())->toBe(1);
    expect($vendor->notifications()->count())->toBe(0);

    $headNotification = $head->notifications()->first();
    expect($headNotification->data['title'])->toBe('New Order Created');
    expect($headNotification->data['message'])->toContain('TEST-123');
    expect($headNotification->data['priority'])->toBe('high');
});

test('notification service can get unread count for user', function () {
    $user = User::factory()->create();
    
    // Create some notifications
    $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Test', 'message' => 'Test message'],
        'read_at' => null,
    ]);
    
    $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Test 2', 'message' => 'Test message 2'],
        'read_at' => now(),
    ]);

    $notificationService = new NotificationService();
    $unreadCount = $notificationService->getUnreadCount($user);

    expect($unreadCount)->toBe(1);
});

test('notification service can mark notification as read', function () {
    $user = User::factory()->create();
    
    $notification = $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Test', 'message' => 'Test message'],
        'read_at' => null,
    ]);

    $notificationService = new NotificationService();
    $success = $notificationService->markAsRead($notification->id);

    expect($success)->toBe(true);
    $notification->refresh();
    expect($notification->read_at)->not->toBeNull();
});

test('notification service can mark all notifications as read', function () {
    $user = User::factory()->create();
    
    // Create multiple unread notifications
    $user->notifications()->createMany([
        [
            'type' => 'SystemAlert',
            'data' => ['title' => 'Test 1', 'message' => 'Test message 1'],
            'read_at' => null,
        ],
        [
            'type' => 'OrderCreated',
            'data' => ['title' => 'Test 2', 'message' => 'Test message 2'],
            'read_at' => null,
        ],
    ]);

    $notificationService = new NotificationService();
    $markedCount = $notificationService->markAllAsRead($user);

    expect($markedCount)->toBe(2);
    expect($user->unreadNotifications()->count())->toBe(0);
});

test('notification controller returns notifications for authenticated user', function () {
    $user = User::factory()->create();
    
    $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Test', 'message' => 'Test message'],
        'read_at' => null,
    ]);

    $response = $this->actingAs($user)
        ->get('/notifications')
        ->assertStatus(200);

    $data = $response->json();
    expect($data['notifications'])->toHaveCount(1);
    expect($data['unread_count'])->toBe(1);
});

test('notification controller can mark notification as read', function () {
    $user = User::factory()->create();
    
    $notification = $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Test', 'message' => 'Test message'],
        'read_at' => null,
    ]);

    $response = $this->actingAs($user)
        ->patch("/notifications/{$notification->id}/read")
        ->assertStatus(200);

    $data = $response->json();
    expect($data['message'])->toBe('Notification marked as read');
    expect($data['unread_count'])->toBe(0);
});

test('notification controller can mark all notifications as read', function () {
    $user = User::factory()->create();
    
    // Create multiple unread notifications
    $user->notifications()->createMany([
        [
            'type' => 'SystemAlert',
            'data' => ['title' => 'Test 1', 'message' => 'Test message 1'],
            'read_at' => null,
        ],
        [
            'type' => 'OrderCreated',
            'data' => ['title' => 'Test 2', 'message' => 'Test message 2'],
            'read_at' => null,
        ],
    ]);

    $response = $this->actingAs($user)
        ->patch('/notifications/mark-all-read')
        ->assertStatus(200);

    $data = $response->json();
    expect($data['message'])->toBe('All notifications marked as read');
    expect($data['marked_count'])->toBe(2);
    expect($data['unread_count'])->toBe(0);
});

test('notification controller can delete notification', function () {
    $user = User::factory()->create();
    
    $notification = $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Test', 'message' => 'Test message'],
        'read_at' => null,
    ]);

    $response = $this->actingAs($user)
        ->delete("/notifications/{$notification->id}")
        ->assertStatus(200);

    $data = $response->json();
    expect($data['message'])->toBe('Notification deleted');
    expect($data['unread_count'])->toBe(0);
    expect($user->notifications()->count())->toBe(0);
});

test('notification controller returns unread count', function () {
    $user = User::factory()->create();
    
    // Create some notifications
    $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Test', 'message' => 'Test message'],
        'read_at' => null,
    ]);
    
    $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Test 2', 'message' => 'Test message 2'],
        'read_at' => now(),
    ]);

    $response = $this->actingAs($user)
        ->get('/notifications/unread-count')
        ->assertStatus(200);

    $data = $response->json();
    expect($data['unread_count'])->toBe(1);
});

test('notification controller filters notifications by type', function () {
    $user = User::factory()->create();
    
    $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'System Alert', 'message' => 'System message'],
        'read_at' => null,
    ]);
    
    $user->notifications()->create([
        'type' => 'OrderCreated',
        'data' => ['title' => 'New Order', 'message' => 'Order message'],
        'read_at' => null,
    ]);

    $response = $this->actingAs($user)
        ->get('/notifications?type=SystemAlert')
        ->assertStatus(200);

    $data = $response->json();
    expect($data['notifications'])->toHaveCount(1);
    expect($data['notifications'][0]['type'])->toBe('SystemAlert');
});

test('notification controller filters notifications by read status', function () {
    $user = User::factory()->create();
    
    $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Unread', 'message' => 'Unread message'],
        'read_at' => null,
    ]);
    
    $user->notifications()->create([
        'type' => 'SystemAlert',
        'data' => ['title' => 'Read', 'message' => 'Read message'],
        'read_at' => now(),
    ]);

    $response = $this->actingAs($user)
        ->get('/notifications?read=0')
        ->assertStatus(200);

    $data = $response->json();
    expect($data['notifications'])->toHaveCount(1);
    expect($data['notifications'][0]['read'])->toBe(false);
});
