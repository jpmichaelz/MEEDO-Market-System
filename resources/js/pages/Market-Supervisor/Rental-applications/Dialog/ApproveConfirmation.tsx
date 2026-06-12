import {
    AlertCircle,
    Calendar,
    CheckCircle,
    DollarSign,
    Hash,
    Mail,
    MapPin,
    Phone,
    Store,
    User,
} from 'lucide-react';
import React from 'react';

import { DetailRow } from '@/components/DetailRow';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import type { RentalApplication } from '../RentalApplicationTableList';

interface ApproveConfirmationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: RentalApplication | null;
    onConfirm: (
        application: RentalApplication,
        checked: boolean,
        occupancyStartDate?: string,
        notes?: string,
    ) => void;
    isApproving: boolean;
}

export const ApproveConfirmationDialog: React.FC<
    ApproveConfirmationDialogProps
> = ({ open, onOpenChange, application, onConfirm, isApproving }) => {
    if (!application) return null;

    const vendorName = `${application.vendor.first_name} ${application.vendor.last_name}`;
    const stallNumber = application.stall.stall_number;
    const rentalRate = application.stall.rental_rate;
    const [occupancyStartDate, setOccupancyStartDate] = React.useState<string>(
        new Date().toISOString().split('T')[0],
    );
    const [notes, setNotes] = React.useState<string>('');

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const handleConfirm = () => {
        onConfirm(application, isApproving, occupancyStartDate, notes);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl rounded-xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="text-center space-y-2">
                    {/* Icon and Title in same row */}
                    <div className="flex items-center justify-center gap-2">
                        {/* Icon with subtle background */}
                        <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full ${
                                isApproving
                                    ? 'bg-green-100 text-green-600 border border-green-200'
                                    : 'bg-amber-100 text-amber-600 border border-amber-200'
                            }`}
                        >
                            {isApproving ? (
                                <CheckCircle className="h-5 w-5" />
                            ) : (
                                <AlertCircle className="h-5 w-5" />
                            )}
                        </div>

                        <DialogTitle className="text-lg font-bold text-left">
                            {isApproving
                                ? 'Approve Application'
                                : 'Revoke Access'}
                        </DialogTitle>
                    </div>

                    <DialogDescription className="text-xs text-muted-foreground max-w-md mx-auto">
                        {isApproving
                            ? `Approve ${vendorName}'s application for Stall ${stallNumber}?`
                            : `Revoke ${vendorName}'s access to Stall ${stallNumber}?`}
                    </DialogDescription>
                </DialogHeader>

                {/* Divider */}
                <div className="border-t border-2 border-green-400" />

                {/* Three-Column Layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    <DetailRow
                        label="Application ID"
                        value={`#${application?.application_id}`}
                        icon={<Hash size={13} />}
                    />
                    <DetailRow
                        label="Application Status"
                        value={
                            application?.application_status
                                ?.replace('_', ' ')
                                .toUpperCase() || 'PENDING'
                        }
                        icon={<CheckCircle size={13} />}
                    />
                    <DetailRow
                        label="Submitted Date"
                        value={
                            application?.submitted_at
                                ? formatDate(application.submitted_at)
                                : '—'
                        }
                        icon={<Calendar size={13} />}
                    />
                    <DetailRow
                        label="Full Name"
                        value={vendorName}
                        icon={<User size={13} />}
                    />
                    <DetailRow
                        label="Email"
                        value={application?.vendor?.email || '—'}
                        icon={<Mail size={13} />}
                    />
                    <DetailRow
                        label="Contact Number"
                        value={application?.vendor?.contact_number || '—'}
                        icon={<Phone size={13} />}
                    />
                    <DetailRow
                        label="Address"
                        value={application?.vendor?.address || '—'}
                        icon={<MapPin size={13} />}
                    />
                    <DetailRow
                        label="Stall Number"
                        value={stallNumber}
                        icon={<Store size={13} />}
                    />
                    <DetailRow
                        label="Monthly Rate"
                        value={rentalRate}
                        icon={<DollarSign size={13} />}
                    />
                </div>

                {/* Additional fields for approval */}
                {isApproving && (
                    <div className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label
                                htmlFor="occupancy_start_date"
                                className="text-sm font-medium"
                            >
                                Occupancy Start Date
                            </Label>
                            <Input
                                id="occupancy_start_date"
                                type="date"
                                value={occupancyStartDate}
                                onChange={(e) =>
                                    setOccupancyStartDate(e.target.value)
                                }
                                min={new Date().toISOString().split('T')[0]}
                                className="w-full"
                            />
                            <p className="text-xs text-muted-foreground">
                                The date the vendor will start occupying the
                                stall
                            </p>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <Label
                                    htmlFor="notes"
                                    className="text-sm font-medium"
                                >
                                    Notes (Optional)
                                </Label>
                                <span
                                    className={`text-xs font-medium ${
                                        notes.length > 800
                                            ? 'text-red-500'
                                            : notes.length > 600
                                              ? 'text-amber-500'
                                              : 'text-muted-foreground'
                                    }`}
                                >
                                    {notes.length}/1000
                                </span>
                            </div>
                            <textarea
                                id="notes"
                                value={notes}
                                onChange={(
                                    e: React.ChangeEvent<HTMLTextAreaElement>,
                                ) => setNotes(e.target.value)}
                                placeholder="Add any notes about this approval, e.g., special terms, stall location adjustments, or agreements made with the vendor..."
                                className="w-full min-h-[120px] p-4 text-sm bg-slate-50 border-2 border-slate-300 rounded-xl transition-all duration-200 
                                 focus:bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-500 outline-none resize-y placeholder:text-slate-400"
                                rows={4}
                                maxLength={1000}
                            />
                            <p className="text-xs text-muted-foreground">
                                Record important details about the approval for
                                future reference
                            </p>
                        </div>
                    </div>
                )}

                {/* Action Warning */}
                <div
                    className={`rounded-lg border p-3 text-lg ${
                        isApproving
                            ? 'bg-green-50 border-green-200 text-green-800'
                            : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                >
                    <div className="flex items-start gap-2">
                        {isApproving ? (
                            <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        ) : (
                            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        )}
                        <div className="space-y-1">
                            <div className="font-medium text-sm">
                                {isApproving
                                    ? 'Approval Confirmation'
                                    : 'Revocation Warning'}
                            </div>
                            <div className="text-xs opacity-90 leading-tight">
                                {isApproving
                                    ? 'The vendor will receive immediate access to operate this stall and will be notified of the approval.'
                                    : 'The vendor will immediately lose access to this stall and will be notified of the revocation.'}
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter className="flex gap-3">
                    <Button
                        variant="outline"
                        className="flex-1 hover:bg-red-600 cursor-pointer"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={handleConfirm}
                        className={`flex-1 font-medium ${
                            isApproving
                                ? 'bg-green-600 hover:bg-green-700 border-green-600'
                                : 'bg-amber-600 hover:bg-amber-700 border-amber-600'
                        } text-white`}
                    >
                        {isApproving ? (
                            <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approve Application
                            </>
                        ) : (
                            <>
                                <AlertCircle className="h-4 w-4 mr-2" />
                                Revoke Access
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
