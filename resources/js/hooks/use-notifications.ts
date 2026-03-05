import { useCallback } from 'react';
import { toast } from 'sonner';
import {
  notification,
  type NotificationOptions,
  type NotificationType,
} from '@/lib/notifications';

export const useNotifications = () => {
  // Vendor-related notifications
  const notifyVendorImageUploaded = useCallback((vendorName: string, options?: NotificationOptions) => {
    return notification.vendorImageUploaded(vendorName, options);
  }, []);

  const notifyVendorLetterSubmitted = useCallback((vendorName: string, options?: NotificationOptions) => {
    return notification.vendorLetterSubmitted(vendorName, options);
  }, []);

  const notifyVendorApproved = useCallback((vendorName: string, options?: NotificationOptions) => {
    return notification.vendorApproved(vendorName, options);
  }, []);

  const notifyVendorRejected = useCallback((vendorName: string, reason?: string, options?: NotificationOptions) => {
    return notification.vendorRejected(vendorName, reason, options);
  }, []);

  // General notifications
  const showSuccess = useCallback((message: string, options?: NotificationOptions) => {
    return toast.success(message, options);
  }, []);

  const showError = useCallback((message: string, options?: NotificationOptions) => {
    return toast.error(message, options);
  }, []);

  const showInfo = useCallback((message: string, options?: NotificationOptions) => {
    return toast.info(message, options);
  }, []);

  const showWarning = useCallback((message: string, options?: NotificationOptions) => {
    return toast.warning(message, options);
  }, []);

  const showLoading = useCallback((message: string, options?: NotificationOptions) => {
    return toast.loading(message, options);
  }, []);

  const showCustom = useCallback((message: string, type: NotificationType, options?: NotificationOptions) => {
    return notification.show(message, type, options);
  }, []);

  // Dismiss functions
  const dismissAll = useCallback(() => {
    toast.dismiss();
  }, []);

  const dismissToast = useCallback((id: string | number) => {
    toast.dismiss(id);
  }, []);

  return {
    // Vendor notifications
    notifyVendorImageUploaded,
    notifyVendorLetterSubmitted,
    notifyVendorApproved,
    notifyVendorRejected,
    
    // General notifications
    showSuccess,
    showError,
    showInfo,
    showWarning,
    showLoading,
    showCustom,
    
    // Dismiss functions
    dismissAll,
    dismissToast,
  };
};

export type { NotificationOptions, NotificationType };
