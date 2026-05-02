import { Calendar, Download, Eye, FileText, MapPin } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface RentalApplication {
    id: string;
    applicationNumber: string;
    stallId: string;
    stallNumber: string;
    stallLocation: string;
    applicationDate: string;
    status: 'pending' | 'approved' | 'rejected' | 'under_review';
    paymentStatus?: 'full_pay' | 'partial_pay';
    monthlyRent: number;
    submittedBy: string;
    reviewedBy?: string;
    reviewDate?: string;
    notes?: string;
}

interface RentalApplicationTableProps {
    applications: RentalApplication[];
    searchTerm: string;
    statusFilter: string;
    onViewDetails: (application: RentalApplication) => void;
    getStatusBadge: (status: string) => React.ReactNode;
    onToggleApproval?: (
        application: RentalApplication,
        checked: boolean,
    ) => void;
    showApprovalToggle?: boolean;
}

export default function RentalApplicationTable({
    applications,
    searchTerm,
    statusFilter,
    onViewDetails,
    getStatusBadge,
    onToggleApproval,
    showApprovalToggle = false,
}: RentalApplicationTableProps) {
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    // Payment status badge styling
    const getPaymentStatusBadge = (paymentStatus?: string) => {
        if (!paymentStatus) return null;

        const styles = {
            full_pay: 'bg-green-100 text-green-800 border-green-200',
            partial_pay: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        };

        const icons = {
            full_pay: (
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1" />
            ),
            partial_pay: (
                <span className="w-2 h-2 bg-yellow-500 rounded-full mr-1" />
            ),
        };

        return (
            <Badge
                variant="outline"
                className={styles[paymentStatus as keyof typeof styles]}
            >
                <span className="flex items-center gap-1">
                    {icons[paymentStatus as keyof typeof icons]}
                    {paymentStatus === 'full_pay' ? 'Full Pay' : 'Partial Pay'}
                </span>
            </Badge>
        );
    };
    return (
        <>
            {/* Desktop Table View */}
            <div className="hidden lg:block rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
                <div className="overflow-x-auto">
                    <Table className="w-full">
                        <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                    Application #
                                </TableHead>
                                <TableHead className="min-w-[180px] text-[11px] uppercase tracking-wider font-semibold">
                                    Stall Details
                                </TableHead>
                                <TableHead className="w-[100px] text-[11px] uppercase tracking-wider font-semibold">
                                    Date
                                </TableHead>
                                <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                    Status
                                </TableHead>
                                <TableHead className="w-[110px] text-[11px] uppercase tracking-wider font-semibold">
                                    Stall Monthly Rent
                                </TableHead>
                                <TableHead className="min-w-[160px] text-[11px] uppercase tracking-wider font-semibold">
                                    Submitted By
                                </TableHead>
                                {showApprovalToggle && (
                                    <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                        Quick Approve
                                    </TableHead>
                                )}
                                <TableHead className="text-center pr-6 w-[80px] text-[11px] uppercase tracking-wider font-semibold">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {applications.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={showApprovalToggle ? 9 : 8}
                                        className="h-48 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                                                <FileText className="h-8 w-8 text-slate-400" />
                                            </div>
                                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                No applications found
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {searchTerm ||
                                                statusFilter !== 'all'
                                                    ? 'Try adjusting your filters'
                                                    : "You haven't submitted any rental applications yet"}
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                applications.map((application) => (
                                    <TableRow
                                        key={application.id}
                                        className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                    >
                                        <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                            #{application.applicationNumber}
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <div className="space-y-1">
                                                <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                                                    {application.stallNumber}
                                                </div>
                                                <div className="text-xs text-muted-foreground hover:text-blue-600 transition-colors cursor-default flex items-center gap-1">
                                                    <MapPin className="w-3 h-3" />
                                                    {application.stallLocation}
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {
                                                        application.applicationDate
                                                    }
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4 text-center">
                                            {getStatusBadge(application.status)}
                                        </TableCell>

                                        <TableCell className="py-4 text-center">
                                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                                                ₱
                                                {application.monthlyRent.toLocaleString()}
                                                .00
                                            </span>
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8 border border-slate-200 dark:border-slate-800">
                                                    <AvatarFallback className="bg-blue-50 text-blue-700 text-[10px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                        {getInitials(
                                                            application.submittedBy,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="text-sm text-slate-900 dark:text-slate-100">
                                                    {application.submittedBy}
                                                </span>
                                            </div>
                                        </TableCell>

                                        {showApprovalToggle && (
                                            <TableCell className="py-4 text-center">
                                                <div className="flex items-center justify-center">
                                                    <Switch
                                                        checked={
                                                            application.status ===
                                                            'approved'
                                                        }
                                                        onCheckedChange={(
                                                            checked: boolean,
                                                        ) =>
                                                            onToggleApproval?.(
                                                                application,
                                                                checked,
                                                            )
                                                        }
                                                        className="data-[state=checked]:bg-emerald-500"
                                                    />
                                                </div>
                                            </TableCell>
                                        )}

                                        <TableCell className="py-4 text-right pr-6">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                    onClick={() =>
                                                        onViewDetails(
                                                            application,
                                                        )
                                                    }
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                                                >
                                                    <Download className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden space-y-4">
                {applications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 opacity-60">
                        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                            <FileText className="h-8 w-8 text-slate-400" />
                        </div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            No applications found
                        </p>
                        <p className="text-xs text-muted-foreground text-center">
                            {searchTerm || statusFilter !== 'all'
                                ? 'Try adjusting your filters'
                                : "You haven't submitted any rental applications yet"}
                        </p>
                    </div>
                ) : (
                    applications.map((application) => (
                        <div
                            key={application.id}
                            className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-white dark:bg-slate-900 space-y-3"
                        >
                            {/* Header with Application Number and Status */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-mono text-muted-foreground">
                                            #{application.applicationNumber}
                                        </span>
                                        {getPaymentStatusBadge(
                                            application.paymentStatus,
                                        )}
                                    </div>
                                    <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                                        {application.stallNumber}
                                    </div>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <MapPin className="h-3 w-3" />
                                        <span className="truncate">
                                            {application.stallLocation}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    {getStatusBadge(application.status)}
                                    <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        {application.applicationDate}
                                    </div>
                                </div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <span className="text-xs font-medium text-muted-foreground block mb-1">
                                        Monthly Rent
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        ₱
                                        {application.monthlyRent.toLocaleString()}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-xs font-medium text-muted-foreground block mb-1">
                                        Submitted By
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-6 w-6 border border-slate-200 dark:border-slate-800">
                                            <AvatarFallback className="bg-blue-50 text-blue-700 text-[8px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                {getInitials(
                                                    application.submittedBy,
                                                )}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="text-slate-900 dark:text-slate-100 truncate">
                                            {application.submittedBy}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                                <div className="text-xs text-muted-foreground">
                                    ID: #{application.id}
                                </div>
                                <div className="flex gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                        onClick={() =>
                                            onViewDetails(application)
                                        }
                                    >
                                        <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                                    >
                                        <Download className="h-4 w-4" />
                                    </Button>
                                    {showApprovalToggle && (
                                        <Switch
                                            checked={
                                                application.status ===
                                                'approved'
                                            }
                                            onCheckedChange={(
                                                checked: boolean,
                                            ) =>
                                                onToggleApproval?.(
                                                    application,
                                                    checked,
                                                )
                                            }
                                            className="data-[state=checked]:bg-emerald-500 scale-75"
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </>
    );
}
