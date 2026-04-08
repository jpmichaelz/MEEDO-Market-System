# Activity Logs Implementation

## Overview

A comprehensive role-based activity logging system that automatically tracks user actions and provides filtered views based on user roles.

## Features Implemented

### ✅ Core Features

- **ActivityLogger Service** - Centralized logging with convenient methods
- **ActivityLog Model** - Role-based filtering and relationships
- **Automatic Logging** - Middleware and observers for CRUD operations
- **Role-Based Access** - Different visibility levels per user role
- **React Frontend** - Full-featured activity logs page with filters
- **Dashboard Widget** - Recent activities component for dashboards
- **Export Functionality** - CSV export for authorized users
- **Log Cleanup** - Console command for managing old logs

### ✅ Role-Based Permissions

- **Head**: Can see all logs, export, and clear old logs
- **Market Supervisor**: Can see market-related logs and own actions
- **Revenue Clerk Collector**: Can see financial logs and own actions
- **Vendor**: Can only see their own logs

## Files Created/Modified

### Backend Files

```
app/Services/ActivityLogger.php                    # Logging service
app/Models/ActivityLog.php                        # Model with role filtering
app/Http/Controllers/ActivityLogController.php     # API endpoints
app/Http/Middleware/LogActivity.php               # Request logging
app/Observers/ActivityLogObserver.php             # Model event logging
app/Providers/ActivityLogServiceProvider.php       # Service registration
app/Console/Commands/ClearOldActivityLogs.php     # Cleanup command
bootstrap/providers.php                           # Added service provider
routes/web.php                                    # Added activity log routes
```

### Frontend Files

```
resources/js/pages/ActivityLogs/Index.tsx         # Main activity logs page
resources/js/components/RecentActivitiesWidget.tsx # Dashboard widget
```

## Usage Instructions

### Manual Logging

```php
use App\Services\ActivityLogger;

// Basic logging
ActivityLogger::log('create', 'App\Models\Stall', 1, 'Created new stall');

// Convenience methods
ActivityLogger::login($user);
ActivityLogger::logout($user);
ActivityLogger::created('App\Models\User', $userId);
ActivityLogger::updated('App\Models\Stall', $stallId);
ActivityLogger::deleted('App\Models\Vendor', $vendorId);

// Custom logging
ActivityLogger::custom([
    'action' => 'custom_action',
    'description' => 'Custom description',
    'subject_type' => 'CustomModel',
    'subject_id' => 123
]);
```

### Automatic Logging

The system automatically logs:

- Model CRUD operations (User, Stall, StallRental, Vendor)
- Login/logout actions
- Route-based actions for specific patterns

### Console Commands

```bash
# Clear logs older than 6 months (with confirmation)
php artisan activity-logs:clear

# Clear logs older than 3 months (force without confirmation)
php artisan activity-logs:clear 3 --force
```

### Frontend Usage

#### Activity Logs Page

Access at `/activity-logs` - requires authentication

Features:

- Paginated table (20 entries per page)
- Filters by action, module, user, date range
- Search functionality
- Critical action highlighting
- Export to CSV (authorized users)
- Clear old logs (Head role only)

#### Dashboard Widget

```tsx
import RecentActivitiesWidget from '@/components/RecentActivitiesWidget';

// Basic usage
<RecentActivitiesWidget />

// Customized
<RecentActivitiesWidget
    title="My Recent Activities"
    limit={10}
    showViewAll={true}
    className="mt-4"
/>
```

## Database Schema

The system uses the existing `activity_logs` table:

```sql
- id (bigint unsigned, primary)
- user_id (bigint unsigned, foreign key to users)
- action (varchar(50)) - create, update, delete, login, logout
- subject_type (varchar(255)) - Model class name
- subject_id (bigint unsigned) - Model ID
- description (text) - Action description
- user_agent (varchar(255)) - Browser/device info
- created_at, updated_at (timestamps)
```

## Role-Based Filtering Logic

### Head Role

- Sees ALL activity logs
- Can export logs
- Can clear old logs

### Market Supervisor

- Sees logs for: Stall, Rental, Application, Market modules
- Sees own login/logout actions
- Can export logs

### Revenue Clerk Collector

- Sees logs for: Payment, Revenue, Billing modules
- Sees own login/logout actions
- Can export logs

### Vendor

- Sees ONLY their own logs
- Cannot export or clear logs

## API Endpoints

All endpoints require authentication:

```
GET  /activity-logs              # Main page with filtered logs
GET  /activity-logs/recent       # Recent activities for dashboard widget
GET  /activity-logs/export      # Export logs to CSV
POST /activity-logs/clear        # Clear old logs (Head role only)
```

## Testing the Implementation

### 1. Test Manual Logging

```php
// In any controller or route
ActivityLogger::log('test', null, null, 'Testing activity logging');
```

### 2. Test Automatic Logging

- Create/update/delete a User, Stall, or Vendor
- Login/logout as different user roles
- Check the activity logs page

### 3. Test Role-Based Access

- Login as different user roles
- Verify each role sees appropriate logs
- Test export permissions

### 4. Test Dashboard Widget

Add to any dashboard:

```tsx
<RecentActivitiesWidget limit={5} />
```

## Performance Considerations

- Activity logs are indexed on `user_id`, `created_at`, `action`, `subject_type`
- Role-based filtering uses efficient database queries
- Consider scheduling log cleanup: `0 2 * * 0 php artisan activity-logs:clear 3 --force`

## Security Notes

- All routes require authentication
- Export and clear functions restricted by role
- User agent captured for audit trail
- No sensitive data logged in descriptions

## Customization

### Adding New Models to Track

Edit `app/Providers/ActivityLogServiceProvider.php`:

```php
$trackedModels = [
    User::class,
    Stall::class,
    StallRental::class,
    Vendor::class,
    NewModel::class, // Add your model here
];
```

### Custom Role Filtering

Edit `scopeForUserRole` in `app/Models/ActivityLog.php` to modify visibility rules.

### Custom Actions

Add new action types to the `getActionBadgeColorAttribute` and `getFormattedActionAttribute` methods.

## Troubleshooting

### Logs Not Appearing

1. Check if ActivityLogServiceProvider is registered
2. Verify model observers are attached
3. Check database connection and table structure

### Permission Issues

1. Verify user roles in database
2. Check role-based filtering logic
3. Test with different user accounts

### Performance Issues

1. Add database indexes if needed
2. Implement log cleanup scheduling
3. Consider pagination for large datasets

This implementation provides a robust, scalable activity logging system that integrates seamlessly with your existing Laravel + React application.
