import {
    Briefcase,
    Building2,
    Calendar,
    CheckCircle2,
    FileText,
    Info,
    Mail,
    MapPin,
    Phone,
    ShieldAlert,
    Store,
    User,
} from 'lucide-react';
import React from 'react';

import { PesoSign } from '@/components/CurrencyIcon';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatAnnualGrossIncome } from '@/utils/currency';

import type { RentalApplication } from '../types';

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

    const vendorName =
        `${application.vendor.first_name || ''} ${application.vendor.last_name || ''}`.trim() ||
        'Vendor';
    const stallNumber = application.stall?.stall_number || 'N/A';
    const rentalRate = application.stall?.rental_rate;
    const formattedRate = rentalRate
        ? new Intl.NumberFormat('en-PH', {
              style: 'currency',
              currency: 'PHP',
          }).format(Number(rentalRate))
        : '—';

    const [occupancyStartDate, setOccupancyStartDate] = React.useState<string>(
        new Date().toISOString().split('T')[0],
    );
    const [notes, setNotes] = React.useState<string>('');

    const formatDate = (dateString?: string) => {
        if (!dateString) return '—';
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
            <DialogContent
                className="
                    !p-0 overflow-hidden border-none shadow-2xl flex flex-col
                    bg-slate-50 dark:bg-[#0B0D14] text-slate-900 dark:text-slate-100

                    /* Mobile — full screen */
                    !w-screen !max-w-none !h-[100dvh] !rounded-none !translate-x-0 !translate-y-0 !top-0 !left-0

                    /* sm+ — slide up centered dialog matching View.tsx */
                    sm:!w-[92vw] sm:!max-w-[720px] sm:!h-[85vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2
                "
            >
                {/* Header Banner - Market Supervisor Blue Theme */}
                <div
                    className={`px-5 py-4 border-b relative overflow-hidden shrink-0 ${
                        isApproving
                            ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white border-blue-700'
                            : 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white border-amber-700'
                    }`}
                >
                    {/* Subtle Background Pattern */}
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none" />

                    <div className="flex items-center gap-3.5 relative z-10">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/20 shadow-inner text-white">
                            {isApproving ? (
                                <CheckCircle2 className="h-5 w-5 stroke-[2.2]" />
                            ) : (
                                <ShieldAlert className="h-5 w-5 stroke-[2.2]" />
                            )}
                        </div>

                        <div className="space-y-0.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <DialogTitle className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                                    {isApproving
                                        ? 'Approve Rental Application'
                                        : 'Revoke Rental Application'}
                                </DialogTitle>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/30 uppercase tracking-wider shrink-0">
                                    Supervisor Action
                                </span>
                            </div>
                            <DialogDescription className="text-xs text-blue-50/90 dark:text-amber-50/90 truncate">
                                {isApproving
                                    ? `Grant ${vendorName} official tenancy for Stall #${stallNumber}.`
                                    : `Confirm revocation of ${vendorName}'s lease access for Stall #${stallNumber}.`}
                            </DialogDescription>
                        </div>
                    </div>
                </div>

                {/* Main Scrollable Content */}
                <div className="p-4 sm:p-5 space-y-4 flex-1 overflow-y-auto min-h-0">
                    {/* Vendor & Stall Highlight Card */}
                    <div className="rounded-xl border border-blue-100 dark:border-blue-900/30 bg-blue-50/40 dark:bg-blue-950/20 p-3.5 space-y-3">
                        <div className="flex items-center justify-between border-b border-blue-100/80 dark:border-blue-900/40 pb-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="h-9 w-9 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
                                    {application.vendor.first_name?.[0] || 'V'}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                        {vendorName}
                                    </h4>
                                    <span className="text-xs text-blue-600 dark:text-blue-400 font-medium block truncate">
                                        Application #
                                        {application.application_id}
                                    </span>
                                </div>
                            </div>

                            <div className="text-right shrink-0">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-xs shadow-sm">
                                    <Store className="h-3.5 w-3.5" />
                                    Stall #{stallNumber}
                                </span>
                                <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                                    Rate:{' '}
                                    <strong className="text-slate-900 dark:text-slate-100">
                                        {formattedRate}
                                    </strong>
                                    /mo
                                </span>
                            </div>
                        </div>

                        {/* Expanded Vendor Personal Information Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <Mail className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Email
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {application.vendor?.email || 'N/A'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <Phone className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Contact Number
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {application.vendor?.contact_number ||
                                            'N/A'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <Calendar className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Submitted Date
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {formatDate(application.submitted_at)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <MapPin className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Address
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {application.vendor?.address ||
                                            application.vendor?.residence ||
                                            'N/A'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <User className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Birthdate / Sex / Age
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {application.vendor?.birthdate
                                            ? formatDate(
                                                  application.vendor.birthdate,
                                              )
                                            : 'N/A'}
                                        {application.vendor?.sex
                                            ? ` (${application.vendor.sex})`
                                            : ''}
                                        {application.vendor?.age
                                            ? ` - ${application.vendor.age} yrs`
                                            : ''}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <Building2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Residence
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {application.vendor?.residence || 'N/A'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <User className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Civil Status
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block capitalize">
                                        {application.vendor?.civil_status
                                            ? application.vendor.civil_status.replace(
                                                  '_',
                                                  ' ',
                                              )
                                            : 'N/A'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <Briefcase className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Occupation
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {application.vendor?.occupation ||
                                            'N/A'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-50 dark:border-slate-800 min-w-0">
                                <PesoSign className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <span className="text-[10px] text-slate-400 font-medium block uppercase">
                                        Annual Gross Income
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {formatAnnualGrossIncome(
                                            application.vendor
                                                ?.annual_gross_income,
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Interactive Form Controls */}
                    {isApproving && (
                        <div className="space-y-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3.5 sm:p-4">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="occupancy_start_date"
                                    className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                                >
                                    <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                    Occupancy Start Date{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="occupancy_start_date"
                                    type="date"
                                    value={occupancyStartDate}
                                    onChange={(e) =>
                                        setOccupancyStartDate(e.target.value)
                                    }
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full h-9 text-xs bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg"
                                />
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Official start date for vendor tenancy and
                                    automated recurring billing schedule.
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <Label
                                        htmlFor="notes"
                                        className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                                    >
                                        <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                        Approval Remarks / Special Terms
                                        (Optional)
                                    </Label>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                        {notes.length}/1000
                                    </span>
                                </div>
                                <textarea
                                    id="notes"
                                    value={notes}
                                    onChange={(
                                        e: React.ChangeEvent<HTMLTextAreaElement>,
                                    ) => setNotes(e.target.value)}
                                    placeholder="Add any specific guidelines, stall arrangements, or agreements..."
                                    className="w-full min-h-[75px] p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg transition-all duration-200 
                                     focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-y placeholder:text-slate-400 text-slate-900 dark:text-slate-100"
                                    rows={3}
                                    maxLength={1000}
                                />
                            </div>
                        </div>
                    )}

                    {/* Notice Box */}
                    <div className="p-3 rounded-xl border border-blue-200/80 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/30 text-blue-900 dark:text-blue-300 text-xs flex items-start gap-2.5">
                        <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                            <h5 className="font-bold text-xs text-blue-950 dark:text-blue-200">
                                {isApproving
                                    ? 'Supervisor Post-Approval Process'
                                    : 'Revocation Process'}
                            </h5>
                            <p className="text-[11px] leading-relaxed opacity-90">
                                {isApproving
                                    ? 'Approving will grant immediate tenancy access, automatically issue the first month rent bill, and send an SMS notification to the vendor.'
                                    : 'Revoking will terminate the tenancy agreement, clear future pending bills, and make Stall #' +
                                      stallNumber +
                                      ' available for re-application.'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer Controls */}
                <DialogFooter className="px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-row items-center justify-end gap-2 shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 sm:h-9 px-3.5 sm:px-4 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="button"
                        size="sm"
                        onClick={handleConfirm}
                        className={`h-8 sm:h-9 px-4 sm:px-5 text-xs font-bold rounded-lg shadow-sm transition-all duration-200 active:scale-[0.98] ${
                            isApproving
                                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20'
                                : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20'
                        }`}
                    >
                        {isApproving ? (
                            <>
                                <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 stroke-[2.2]" />
                                Confirm & Approve
                            </>
                        ) : (
                            <>
                                <ShieldAlert className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 stroke-[2.2]" />
                                Confirm Revocation
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
