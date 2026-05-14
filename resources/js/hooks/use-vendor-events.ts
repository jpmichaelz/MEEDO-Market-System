import { useCallback, useEffect } from 'react';
import { show } from '@/routes/market-supervisor/manage-vendors';
import { useNotifications } from './use-notifications';

interface VendorEvent {
    type: 'image_uploaded' | 'letter_submitted' | 'vendor_registered';
    vendorId: number;
    vendorName: string;
    timestamp: string;
    data?: Record<string, unknown>;
}

export const useVendorEvents = () => {
    const { notifyVendorImageUploaded, notifyVendorLetterSubmitted, showInfo } =
        useNotifications();

    // Receiving vendor events from backend (WebSocket, SSE, or polling)
    const handleVendorEvent = useCallback(
        (event: VendorEvent) => {
            switch (event.type) {
                case 'image_uploaded':
                    notifyVendorImageUploaded(event.vendorName, {
                        description:
                            'Letter of intent image received and waiting for approval',
                        action: {
                            label: 'Review',
                            onClick: () => {
                                // Navigate to vendor details
                                window.location.href = show({
                                    id: event.vendorId,
                                }).url;
                            },
                        },
                    });
                    break;

                case 'letter_submitted':
                    notifyVendorLetterSubmitted(event.vendorName, {
                        description:
                            'Review and approve the submitted document',
                        action: {
                            label: 'Review Now',
                            onClick: () => {
                                // Navigate to vendor details
                                window.location.href = show({
                                    id: event.vendorId,
                                }).url;
                            },
                        },
                    });
                    break;

                case 'vendor_registered':
                    showInfo(`New vendor ${event.vendorName} has registered`, {
                        description: 'Review their application and documents',
                        action: {
                            label: 'View Application',
                            onClick: () => {
                                // Navigate to vendor details
                                window.location.href = show({
                                    id: event.vendorId,
                                }).url;
                            },
                        },
                    });
                    break;

                default:
                    console.warn('Unknown vendor event type:', event.type);
            }
        },
        [notifyVendorImageUploaded, notifyVendorLetterSubmitted, showInfo],
    );

    useEffect(() => {
        // In a real implementation, this would connect to your backend
        // via WebSocket, SSE, or periodic polling

        // For demo purposes, we'll simulate some events if needed
        /*
        const simulateEvents = () => {
            const events: VendorEvent[] = [
                {
                    type: 'image_uploaded',
                    vendorId: 1,
                    vendorName: 'Juan Dela Cruz',
                    timestamp: new Date().toISOString(),
                },
                {
                    type: 'letter_submitted',
                    vendorId: 2,
                    vendorName: 'Maria Santos',
                    timestamp: new Date().toISOString(),
                },
            ];

            const randomEvent = events[Math.floor(Math.random() * events.length)];
            
            setTimeout(() => {
                handleVendorEvent(randomEvent);
            }, 30000);
        };

        simulateEvents();
        */

        // Cleanup
        return () => {
            // Close WebSocket/SSE connection here
        };
    }, [handleVendorEvent]);

    // Function to manually trigger events (for testing)
    const triggerVendorEvent = useCallback(
        (event: VendorEvent) => {
            handleVendorEvent(event);
        },
        [handleVendorEvent],
    );

    return {
        triggerVendorEvent,
        handleVendorEvent,
    };
};
