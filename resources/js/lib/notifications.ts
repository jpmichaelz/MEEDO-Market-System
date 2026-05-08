import { toast } from 'sonner';
import manageVendors from '@/routes/market-supervisor/manage-vendors/index';

export type NotificationType = 'success' | 'error' | 'info' | 'warning' | 'loading';

export interface NotificationOptions {
  duration?: number;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  icon?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissible?: boolean;
}

class NotificationService {
  // Vendor-related notifications
  vendorImageUploaded(vendorName: string, options?: NotificationOptions) {
    return toast.success(`${vendorName} uploaded an image`, {
      description: 'Letter of intent image received and waiting for approval',
      duration: 5000,
      ...options,
    });
  }

  vendorLetterSubmitted(vendorName: string, options?: NotificationOptions) {
    return toast.info(`${vendorName} submitted letter of intent`, {
      description: 'Review and approve the submitted document',
      duration: 6000,
      action: {
        label: 'Review',
        onClick: () => {
          // Navigate to vendor management or specific vendor
          window.location.href = manageVendors.index().url;
        },
      },
      ...options,
    });
  }

  vendorApproved(vendorName: string, options?: NotificationOptions) {
    return toast.success(`${vendorName} has been approved`, {
      description: 'Vendor account is now active',
      duration: 4000,
      ...options,
    });
  }

  vendorRejected(vendorName: string, reason?: string, options?: NotificationOptions) {
    return toast.error(`${vendorName} has been rejected`, {
      description: reason || 'Vendor application was not approved',
      duration: 5000,
      ...options,
    });
  }

  // General notifications
  show(message: string, type: NotificationType = 'info', options?: NotificationOptions) {
    switch (type) {
      case 'success':
        return toast.success(message, options);
      case 'error':
        return toast.error(message, options);
      case 'warning':
        return toast.warning(message, options);
      case 'loading':
        return toast.loading(message, options);
      default:
        return toast.info(message, options);
    }
  }

  // Custom notification with full control
  custom(title: string, type: NotificationType, options?: NotificationOptions) {
    return this.show(title, type, options);
  }

  // Dismiss all notifications
  dismiss() {
    toast.dismiss();
  }

  // Dismiss specific toast
  dismissToast(id: string | number) {
    toast.dismiss(id);
  }
}

export const notification = new NotificationService();

// Export individual functions for convenience
export const notifyVendorImageUploaded = (vendorName: string, options?: NotificationOptions) =>
  notification.vendorImageUploaded(vendorName, options);

export const notifyVendorLetterSubmitted = (vendorName: string, options?: NotificationOptions) =>
  notification.vendorLetterSubmitted(vendorName, options);

export const notifyVendorApproved = (vendorName: string, options?: NotificationOptions) =>
  notification.vendorApproved(vendorName, options);

export const notifyVendorRejected = (vendorName: string, reason?: string, options?: NotificationOptions) =>
  notification.vendorRejected(vendorName, reason, options);

export const showNotification = (message: string, type: NotificationType = 'info', options?: NotificationOptions) =>
  notification.show(message, type, options);
