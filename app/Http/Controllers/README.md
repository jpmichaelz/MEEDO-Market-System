# Controller Structure Documentation

## Functional Controller Organization

This directory follows a functional approach to controller organization, where each controller has a single, specific responsibility and is grouped by feature/domain.

## Folder Structure

```
app/Http/Controllers/
├── Head/
│   ├── UserManagement/
│   │   ├── ViewUsersController.php           # Display users list
│   │   └── ShowUserController.php            # Display specific user
│   ├── CreateUserController.php              # Handle user creation
│   ├── UpdateUserController.php              # Handle user updates
│   └── DeleteUserController.php              # Handle user deletion
├── MarketSupervisor/
│   ├── RentalApplication/
│   │   └── ViewRentalApplicationsController.php # View rental applications
│   ├── VendorManagement/
│   │   ├── VendorController.php               # Manage vendors
│   │   ├── VendorDetailsController.php       # Vendor details
│   │   └── DeleteVendorController.php        # Delete vendors
│   ├── UpdateApprovalController.php          # Handle approvals
│   └── PaymentController/
│       ├── PaymentController.php             # Payment management
│       └── PaymentReportsController.php      # Payment reports
├── Vendor/
│   ├── RentalApplication/
│   │   ├── ShowRentalApplicationController.php # Display rental form
│   │   └── StoreRentalApplicationController.php # Store rental application
│   ├── LetterOfIntent/
│   │   └── LetterOfIntentController.php     # Handle LOI
│   └── PaymentHistoryController.php          # Payment history
└── NotificationController.php               # Global notifications
```

## Naming Convention

Controllers are named with specific, descriptive names that clearly indicate their exact function:

- **Show[Resource]Controller** - Display/view specific resources (e.g., `ShowRentalApplicationController`)
- **Store[Resource]Controller** - Create/save new resources (e.g., `StoreRentalApplicationController`)
- **View[Resources]Controller** - List/display collections (e.g., `ViewRentalApplicationsController`)
- **Update[Resource]Controller** - Modify existing resources
- **Delete[Resource]Controller** - Remove resources

## Benefits of This Approach

1. **Single Responsibility**: Each controller does one thing well
2. **Easy Debugging**: Clear purpose and folder structure makes debugging straightforward
3. **Maintainability**: Easier to locate and modify specific functionality
4. **Testability**: Smaller, focused controllers are easier to test
5. **Readability**: Controller names and folders immediately indicate their purpose
6. **Scalability**: Easy to add new controllers to existing feature folders

## Route Usage

Routes use the `__invoke` method for single-action controllers with aliases to avoid naming conflicts:

```php
use App\Http\Controllers\Vendor\RentalApplication\ShowRentalApplicationController;
use App\Http\Controllers\Vendor\RentalApplication\StoreRentalApplicationController;

// Routes
Route::get('rental-application', ShowRentalApplicationController::class);
Route::post('rental-application', StoreRentalApplicationController::class);
```

## Migration Strategy

When refactoring existing controllers:

1. Create functional folders for related controllers
2. Move specific controllers to appropriate folders
3. Update namespaces in moved controllers
4. Update routes with proper aliases
5. Test thoroughly before removing old controllers
6. Keep documentation updated with new structure
