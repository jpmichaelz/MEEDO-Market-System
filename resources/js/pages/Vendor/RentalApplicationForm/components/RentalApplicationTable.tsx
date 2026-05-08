import {
    Calendar,
    Download,
    Eye,
    FileText,
    MapPin,
    Trash2,
} from 'lucide-react';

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
    submittedBy?: string;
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
    onDeleteApplication?: (application: RentalApplication) => void;
}

export default function RentalApplicationTable({
    applications,
    searchTerm,
    statusFilter,
    onViewDetails,
    getStatusBadge,
    onToggleApproval,
    showApprovalToggle = false,
    onDeleteApplication,
}: RentalApplicationTableProps) {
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
            <div className="hidden lg:block overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
                <Table className="w-full table-fixed">
                    <TableHeader className="bg-slate-50 dark:bg-slate-900">
                        <TableRow className="border-b border-slate-200 dark:border-slate-800 hover:bg-transparent">
                            <TableHead className="w-[140px] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Application #
                            </TableHead>

                            <TableHead className="w-[200px] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Stall Details
                            </TableHead>

                            <TableHead className="w-[120px] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Date
                            </TableHead>

                            <TableHead className="w-[110px] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Status
                            </TableHead>

                            <TableHead className="w-[130px] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Rent
                            </TableHead>

                            {showApprovalToggle && (
                                <TableHead className="w-[100px] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                    Approve
                                </TableHead>
                            )}

                            <TableHead className="w-[100px] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {applications.map((application) => (
                            <TableRow
                                key={application.id}
                                className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                            >
                                {/* APPLICATION NUMBER */}
                                <TableCell className="px-3 py-3 align-middle">
                                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                                        #{application.applicationNumber}
                                    </span>
                                </TableCell>

                                {/* STALL DETAILS */}
                                <TableCell className="px-3 py-3 align-middle">
                                    <div className="space-y-0.5">
                                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                                            {application.stallNumber}
                                        </h3>

                                        <div className="flex items-center gap-1 text-xs text-slate-500">
                                            <MapPin className="h-3 w-3" />
                                            <span>
                                                {application.stallLocation}
                                            </span>
                                        </div>
                                    </div>
                                </TableCell>

                                {/* DATE */}
                                <TableCell className="px-3 py-3 align-middle">
                                    <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                                        <Calendar className="h-3 w-3" />
                                        <span>
                                            {application.applicationDate}
                                        </span>
                                    </div>
                                </TableCell>

                                {/* STATUS */}
                                <TableCell className="px-3 py-3 text-center align-middle">
                                    {getStatusBadge(application.status)}
                                </TableCell>

                                {/* RENT */}
                                <TableCell className="px-3 py-3 text-center align-middle">
                                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                                        ₱
                                        {application.monthlyRent.toLocaleString()}
                                    </span>
                                </TableCell>

                                {/* TOGGLE */}
                                {showApprovalToggle && (
                                    <TableCell className="px-3 py-3 text-center align-middle">
                                        <div className="flex justify-center">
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
                                        </div>
                                    </TableCell>
                                )}

                                {/* ACTIONS */}
                                <TableCell className="px-3 py-3 align-middle">
                                    <div className="flex items-center justify-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                                            onClick={() =>
                                                onViewDetails(application)
                                            }
                                        >
                                            <Eye className="h-3 w-3" />
                                        </Button>

                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                                        >
                                            <Download className="h-3 w-3" />
                                        </Button>

                                        {onDeleteApplication && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 rounded-full hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                                                onClick={() =>
                                                    onDeleteApplication(
                                                        application,
                                                    )
                                                }
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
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
                                    {onDeleteApplication && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                            onClick={() =>
                                                onDeleteApplication(application)
                                            }
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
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
