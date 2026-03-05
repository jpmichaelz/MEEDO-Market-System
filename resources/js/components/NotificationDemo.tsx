import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNotifications } from '@/hooks/use-notifications';

export function NotificationDemo() {
    const {
        notifyVendorImageUploaded,
        notifyVendorLetterSubmitted,
        notifyVendorApproved,
        notifyVendorRejected,
        showSuccess,
        showError,
        showInfo,
        showWarning,
    } = useNotifications();

    const demoVendors = [
        'Juan Dela Cruz',
        'Maria Santos',
        'Jose Reyes',
    ];

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Notification System Demo</CardTitle>
                <CardDescription>
                    Test different notification types for vendor management
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Vendor Image Upload Notifications */}
                <div className="space-y-3">
                    <h4 className="font-semibold text-sm">Vendor Image Upload Notifications</h4>
                    <div className="flex flex-wrap gap-2">
                        {demoVendors.map((vendorName) => (
                            <Button
                                key={`image-${vendorName}`}
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    notifyVendorImageUploaded(vendorName, {
                                        description: 'Letter of intent image received and waiting for approval',
                                        action: {
                                            label: 'Review',
                                            onClick: () => console.log(`Reviewing ${vendorName}'s image`),
                                        },
                                    });
                                }}
                            >
                                {vendorName} uploaded image
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Vendor Letter Submission Notifications */}
                <div className="space-y-3">
                    <h4 className="font-semibold text-sm">Vendor Letter Submission Notifications</h4>
                    <div className="flex flex-wrap gap-2">
                        {demoVendors.map((vendorName) => (
                            <Button
                                key={`letter-${vendorName}`}
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    notifyVendorLetterSubmitted(vendorName, {
                                        description: 'Review and approve the submitted document',
                                        action: {
                                            label: 'Review Now',
                                            onClick: () => console.log(`Reviewing ${vendorName}'s letter`),
                                        },
                                    });
                                }}
                            >
                                {vendorName} submitted letter
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Vendor Approval Notifications */}
                <div className="space-y-3">
                    <h4 className="font-semibold text-sm">Vendor Approval Notifications</h4>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="default"
                            size="sm"
                            onClick={() => {
                                notifyVendorApproved('Juan Dela Cruz', {
                                    description: 'Vendor account is now active',
                                });
                            }}
                        >
                            Approve Vendor
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                                notifyVendorRejected('Maria Santos', 'Incomplete documentation', {
                                    description: 'Please resubmit with complete requirements',
                                });
                            }}
                        >
                            Reject Vendor
                        </Button>
                    </div>
                </div>

                {/* General Notifications */}
                <div className="space-y-3">
                    <h4 className="font-semibold text-sm">General Notifications</h4>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => showSuccess('Operation completed successfully!')}
                        >
                            Success
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => showError('Something went wrong!')}
                        >
                            Error
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => showInfo('Here\'s some useful information')}
                        >
                            Info
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => showWarning('Please review this action')}
                        >
                            Warning
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
