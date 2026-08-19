import { Download } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { downloadVendorQrCard } from '@/utils/downloadVendorQrCard';

interface PaymentQrPassModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor?: {
        first_name: string;
        last_name: string;
        qr_code?: string;
    };
    statusDetails?: any;
    userFirstName: string;
}

export default function PaymentQrPassModal({
    open,
    onOpenChange,
    vendor,
    statusDetails,
    userFirstName,
}: PaymentQrPassModalProps) {
    const [isDownloading, setIsDownloading] = useState(false);
    const qrFileName = vendor?.qr_code;
    const qrCodeUrl = qrFileName ? `/storage/qrcodes/${qrFileName}` : null;

    const handleDownloadQr = async () => {
        if (!qrCodeUrl) return;
        setIsDownloading(true);
        try {
            const fullName = vendor
                ? `${vendor.first_name} ${vendor.last_name}`
                : userFirstName;

            await downloadVendorQrCard({
                qrCodeUrl,
                vendorName: fullName,
                stallNumber: statusDetails?.stall_number ?? null,
            });
            toast.success('QR Pass downloaded successfully.');
        } catch (error) {
            console.error('Failed to download QR card:', error);
            // Fallback direct image download
            try {
                const link = document.createElement('a');
                link.href = qrCodeUrl;
                link.download = `vendor-${userFirstName.toLowerCase()}-qr-pass.svg`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                toast.success('QR Code download started.');
            } catch {
                toast.error('Failed to download QR Pass.');
            }
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="p-5 max-w-sm rounded-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
                <DialogHeader className="flex flex-row justify-between items-center pb-2">
                    <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                        Payment QR Pass
                    </DialogTitle>
                </DialogHeader>
                {vendor?.qr_code && (
                    <div className="flex flex-col items-center py-4 space-y-4">
                        <div className="border border-slate-250 dark:border-slate-700 bg-white p-4 rounded-xl shadow-xs">
                            <img
                                src={`/storage/qrcodes/${vendor.qr_code}`}
                                alt="Vendor QR Pass"
                                className="w-48 h-48 object-contain"
                            />
                        </div>
                        <div className="text-center space-y-1">
                            <h4 className="text-sm font-bold text-slate-955 dark:text-white">
                                {vendor.first_name} {vendor.last_name}
                            </h4>
                            {statusDetails?.stall_number ? (
                                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                    Stall #{statusDetails.stall_number}
                                </p>
                            ) : (
                                <p className="text-xs text-slate-500">
                                    Stall not assigned
                                </p>
                            )}
                        </div>
                        <Button
                            onClick={handleDownloadQr}
                            disabled={isDownloading}
                            className="w-full text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg h-9 shadow-xs cursor-pointer transition-colors"
                        >
                            <Download className="w-3.5 h-3.5 mr-1.5" />{' '}
                            {isDownloading
                                ? 'Generating Pass...'
                                : 'Download Pass'}
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
