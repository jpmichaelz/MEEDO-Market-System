<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\NotificationService;
use App\Enums\UserRole;
use Illuminate\Database\Seeder;

class NotificationDemoSeeder extends Seeder
{
    public function run(): void
    {
        $notificationService = app(NotificationService::class);

        // Get or create users for each role
        $head = User::where('role', UserRole::HEAD->value)->first() 
            ?? User::factory()->create(['role' => UserRole::HEAD->value, 'username' => 'head_user']);
            
        $supervisor = User::where('role', UserRole::SUPERVISOR->value)->first()
            ?? User::factory()->create(['role' => UserRole::SUPERVISOR->value, 'username' => 'supervisor_user']);
            
        $vendor = User::where('role', UserRole::VENDOR->value)->first()
            ?? User::factory()->create(['role' => UserRole::VENDOR->value, 'username' => 'vendor_user']);
            
        $clerk = User::where('role', UserRole::REVENUE_CLERK_COLLECTOR->value)->first()
            ?? User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR->value, 'username' => 'clerk_user']);

        // Create sample notifications for each role
        
        // System Alert for all users
        $notificationService->sendSystemAlert([
            'title' => 'System Maintenance Scheduled',
            'message' => 'The system will be under maintenance this weekend from 2AM to 6AM.',
            'icon' => 'alert-triangle',
            'priority' => 'high',
            'url' => '/dashboard',
        ]);

        // Order Created notification for admin roles
        $notificationService->sendOrderCreated([
            'order_number' => 'ORD-2024-001',
            'customer_name' => 'John Doe',
            'title' => 'New Order Received',
            'message' => 'A new order has been placed for stall rental.',
            'icon' => 'shopping-cart',
            'priority' => 'high',
            'url' => '/orders/ORD-2024-001',
        ]);

        // Reservation Updated notification for relevant staff
        $notificationService->sendReservationUpdated([
            'stall_number' => 'A-12',
            'status' => 'confirmed',
            'vendor_name' => 'Jane Smith',
            'title' => 'Reservation Confirmed',
            'message' => 'Stall A-12 reservation has been confirmed.',
            'icon' => 'calendar',
            'priority' => 'normal',
            'url' => '/reservations/123',
        ]);

        // Vendor-specific notifications
        $notificationService->sendSystemAlert([
            'title' => 'Payment Reminder',
            'message' => 'Your monthly rental payment is due in 3 days.',
            'icon' => 'credit-card',
            'priority' => 'normal',
            'target_roles' => ['vendor'],
        ]);

        // Supervisor-specific notifications
        $notificationService->sendSystemAlert([
            'title' => 'New Vendor Application',
            'message' => 'A new vendor has submitted an application for stall rental.',
            'icon' => 'user-plus',
            'priority' => 'normal',
            'target_roles' => ['market_supervisor'],
            'url' => '/market-supervisor/rental-applications',
        ]);

        // Revenue clerk notifications
        $notificationService->sendSystemAlert([
            'title' => 'Payment Processing Alert',
            'message' => '5 payments are pending processing for this month.',
            'icon' => 'alert-triangle',
            'priority' => 'high',
            'target_roles' => ['revenue_clerk_collector'],
            'url' => '/rcc/payment-transaction',
        ]);

        // Create some read notifications for testing
        $notificationService->sendSystemAlert([
            'title' => 'Previous System Update',
            'message' => 'System was successfully updated to version 2.1.0.',
            'icon' => 'check-circle',
            'priority' => 'low',
        ]);

        // Mark some notifications as read for demo purposes
        $head->notifications()->latest()->limit(2)->get()->each->markAsRead();
        $supervisor->notifications()->latest()->limit(1)->get()->each->markAsRead();
        $vendor->notifications()->latest()->limit(1)->get()->each->markAsRead();
        $clerk->notifications()->latest()->limit(1)->get()->each->markAsRead();

        $this->command->info('Notification demo data created successfully!');
        $this->command->info('Users created:');
        $this->command->info('- Head: ' . $head->username);
        $this->command->info('- Supervisor: ' . $supervisor->username);
        $this->command->info('- Vendor: ' . $vendor->username);
        $this->command->info('- Clerk: ' . $clerk->username);
        $this->command->info('');
        $this->command->info('Notifications have been created for each role with appropriate permissions.');
    }
}
