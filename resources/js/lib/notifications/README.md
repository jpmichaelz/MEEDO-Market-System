# Notification System

This notification system provides a simple way to display toast notifications throughout your MEEDO Market System application using Sonner.

## Features

- **Vendor-specific notifications**: Pre-built notifications for common vendor actions
- **General notifications**: Success, error, info, warning, and loading states
- **Customizable**: Duration, position, actions, and descriptions
- **TypeScript support**: Full type safety
- **React Hook**: Easy integration with React components

## Installation

The system uses `sonner` which is already installed in your project.

## Usage

### 1. Using the React Hook (Recommended)

```tsx
import { useNotifications } from '@/hooks/use-notifications';

function MyComponent() {
    const { 
        notifyVendorImageUploaded,
        notifyVendorLetterSubmitted,
        notifyVendorApproved,
        notifyVendorRejected,
        showSuccess,
        showError,
        showInfo,
        showWarning 
    } = useNotifications();

    const handleVendorAction = () => {
        // Vendor uploaded an image
        notifyVendorImageUploaded('Juan Dela Cruz', {
            description: 'Letter of intent image received and waiting for approval',
            action: {
                label: 'Review',
                onClick: () => console.log('Reviewing image'),
            },
        });

        // Show a success message
        showSuccess('Operation completed successfully!');
    };

    return <button onClick={handleVendorAction}>Notify</button>;
}
```

### 2. Using the Notification Service Directly

```tsx
import { 
    notification, 
    notifyVendorImageUploaded,
    showNotification 
} from '@/lib/notifications';

// Direct usage
notifyVendorImageUploaded('Maria Santos');

// Using the service directly
notification.show('Custom message', 'success', {
    duration: 5000,
    description: 'This is a custom notification',
});
```

## Available Notifications

### Vendor-Specific

- `notifyVendorImageUploaded(vendorName, options?)` - When vendor uploads an image
- `notifyVendorLetterSubmitted(vendorName, options?)` - When vendor submits letter of intent
- `notifyVendorApproved(vendorName, options?)` - When vendor is approved
- `notifyVendorRejected(vendorName, reason?, options?)` - When vendor is rejected

### General

- `showSuccess(message, options?)` - Success notification
- `showError(message, options?)` - Error notification
- `showInfo(message, options?)` - Info notification
- `showWarning(message, options?)` - Warning notification
- `showLoading(message, options?)` - Loading notification

## Notification Options

```tsx
interface NotificationOptions {
    duration?: number;           // Auto-dismiss after ms (default: 4000)
    position?: 'top-left' | 'top-center' | 'top-right' | 
               'bottom-left' | 'bottom-center' | 'bottom-right';
    description?: string;        // Additional text below the title
    action?: {                   // Action button
        label: string;
        onClick: () => void;
    };
    dismissible?: boolean;       // Show close button (default: true)
}
```

## Real-time Events

For real-time notifications when vendors perform actions, use the `useVendorEvents` hook:

```tsx
import { useVendorEvents } from '@/hooks/use-vendor-events';

function MarketSupervisorDashboard() {
    const { triggerVendorEvent } = useVendorEvents();

    // This would typically be called by your WebSocket/SSE handler
    const handleWebSocketMessage = (event) => {
        triggerVendorEvent({
            type: 'image_uploaded',
            vendorId: event.vendorId,
            vendorName: event.vendorName,
            timestamp: event.timestamp,
        });
    };

    return <div>Dashboard</div>;
}
```

## Backend Integration

To trigger notifications from your Laravel backend:

### 1. WebSocket/SSE Implementation

```php
// In your Laravel controller/event
event(new VendorImageUploaded($vendor));
```

### 2. API Response Integration

```php
// Return notification data in API responses
return response()->json([
    'data' => $vendors,
    'notifications' => [
        [
            'type' => 'vendor_image_uploaded',
            'vendorName' => 'Juan Dela Cruz',
            'message' => 'Uploaded letter of intent image'
        ]
    ]
]);
```

### 3. Flash Messages

```php
// In your controller
return redirect()->back()->with('notification', [
    'type' => 'success',
    'message' => 'Vendor approved successfully'
]);
```

## Styling

The notifications are styled using your existing Sonner configuration in `app.tsx`. You can customize the appearance by modifying the `Toaster` component:

```tsx
<Toaster
    position="top-center"
    richColors
    theme="light"
    toastOptions={{
        className: 'p-4 !rounded-[22px] !border-none !shadow-[0_20px_50px_rgba(0,0,0,0.2)]',
        classNames: {
            title: 'text-white! font-bold text-[14px] tracking-tight',
            description: 'text-emerald-50! text-[12px] opacity-90 font-medium',
            success: 'bg-emerald-600! text-white!',
            error: 'bg-rose-600! text-white!',
        },
    }}
/>
```

## Examples

### Vendor Upload Flow

```tsx
// When vendor uploads an image
const handleImageUpload = async (vendorId: number, file: File) => {
    try {
        await uploadVendorImage(vendorId, file);
        
        // Notify market supervisor
        notifyVendorImageUploaded('Vendor Name', {
            description: 'Letter of intent image received',
            action: {
                label: 'Review',
                onClick: () => navigateToVendor(vendorId),
            },
        });
    } catch (error) {
        showError('Failed to upload image');
    }
};
```

### Approval Flow

```tsx
// When supervisor approves vendor
const handleApproval = (vendor: Vendor) => {
    updateVendorStatus(vendor.id, 'approved');
    
    notifyVendorApproved(getVendorName(vendor), {
        description: 'Vendor can now access the system',
    });
};
```

## Best Practices

1. **Be specific**: Use vendor-specific notifications when possible
2. **Provide actions**: Include relevant action buttons for better UX
3. **Set appropriate duration**: Longer messages need more time
4. **Use descriptions**: Add context with the description field
5. **Handle errors gracefully**: Always show error notifications for failed operations

## Troubleshooting

### Notifications not showing
- Ensure `Toaster` component is rendered in `app.tsx`
- Check that `sonner` is properly imported
- Verify the hook is used within a React component

### TypeScript errors
- Make sure to import types from the correct paths
- Check that vendor objects have the required properties

### Styling issues
- Verify CSS classes in the `Toaster` configuration
- Check for conflicting styles in your CSS
