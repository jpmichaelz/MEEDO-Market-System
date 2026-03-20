import { Eye, FileCheck } from 'lucide-react';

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
import { formatFilipinoTime } from '../Manage-vendors/Utils';
interface RentalApplication {
    application_id: number;
    vendor_id: number;
    stall_id: number;
    application_status: 'draft' | 'under_review' | 'approved' | 'pending';
    submitted_at: string;
    reviewed_at?: string;
    reviewed_by?: number;
    rejection_reason?: string;
    notes?: string;
    created_at: string;
    updated_at: string;

    // Nested objects
    vendor: {
        vendor_id: number;
        user_id: number;
        first_name: string;
        last_name: string;
        email: string;
        contact_number: string;
        address?: string;
        approval_status: string;
        account_status: string;
    };

    stall: {
        stall_id: number;
        stall_number: string;
        rental_rate: string;
        status: string;
        establishment: 'terminal' | 'public_market' | 'public_gymnasium';
    };
}

interface RentalApplicationTableListProps {
    applications: RentalApplication[];
    loading?: boolean;
    handleViewApplication: (application: RentalApplication) => void;
    handleToggleApproval: (
        application: RentalApplication,
        checked: boolean,
    ) => void;
}

export default function RentalApplicationTableList({
    applications,
    loading = false,
    handleViewApplication,
    handleToggleApproval,
}: RentalApplicationTableListProps) {
    const getInitials = (first: string, last: string) => {
        const firstInitial = first?.[0] || '';
        const lastInitial = last?.[0] || '';
        return `${firstInitial}${lastInitial}`.toUpperCase();
    };

    const getEstablishmentDisplay = (establishment: string) => {
        const establishmentMap: Record<string, string> = {
            terminal: 'Terminal',
            public_market: 'Public Market',
            public_gymnasium: 'Public Gymnasium',
        };
        return establishmentMap[establishment] || establishment;
    };

    return (
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-x-hidden">
            <div className="max-h-[600px] overflow-y-auto overflow-x-hidden">
                <Table className="w-full">
                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50 sticky top-0 z-10">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-[80px] text-[11px] uppercase tracking-wider font-semibold">
                                ID
                            </TableHead>
                            <TableHead className="min-w-[200px] text-[11px] uppercase tracking-wider font-semibold">
                                Applicant
                            </TableHead>
                            <TableHead className="min-w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                Stall Number
                            </TableHead>
                            <TableHead className="min-w-[150px] text-[11px] uppercase tracking-wider font-semibold">
                                Establishment
                            </TableHead>
                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Status
                            </TableHead>
                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Quick Approve
                            </TableHead>
                            <TableHead className="w-[150px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Submission Date
                            </TableHead>
                            <TableHead className="text-center pr-6 w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-48 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600/30 border-t-blue-600" />
                                        <p className="text-sm font-medium text-muted-foreground animate-pulse">
                                            Retrieving applications...
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : applications.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-48 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                                            <FileCheck className="h-8 w-8 text-slate-400" />
                                        </div>
                                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                            No rental applications found
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            applications.map((app) => {
                                return (
                                    <TableRow
                                        key={app.application_id}
                                        className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                    >
                                        <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                            #{app.application_id}
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8 border border-slate-200 dark:border-slate-800">
                                                    <AvatarFallback className="bg-bl    ue-50 text-blue-700 text-[10px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                        {getInitials(
                                                            app.vendor
                                                                ?.first_name ||
                                                                '',
                                                            app.vendor
                                                                ?.last_name ||
                                                                '',
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                                                        {app.vendor
                                                            ?.first_name ||
                                                            ''}{' '}
                                                        {app.vendor
                                                            ?.last_name || ''}
                                                    </span>
                                                    <span className="text-[10px] text-muted-foreground">
                                                        {app.vendor
                                                            ?.contact_number ||
                                                            app.vendor?.email}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4 font-medium text-xs">
                                            <span className="text-slate-600 dark:text-slate-400">
                                                {app.stall?.stall_number ||
                                                    'N/A'}
                                            </span>
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`w-2 h-2 rounded-full ${
                                                        app.stall
                                                            ?.establishment ===
                                                        'terminal'
                                                            ? 'bg-blue-500'
                                                            : app.stall
                                                                    ?.establishment ===
                                                                'public_market'
                                                              ? 'bg-green-500'
                                                              : app.stall
                                                                      ?.establishment ===
                                                                  'public_gymnasium'
                                                                ? 'bg-purple-500'
                                                                : 'bg-gray-400'
                                                    }`}
                                                />
                                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                                    {app.stall?.establishment
                                                        ? getEstablishmentDisplay(
                                                              app.stall
                                                                  ?.establishment,
                                                          )
                                                        : 'N/A'}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4 text-center">
                                            <Badge
                                                className={`text-[10px] font-bold ${
                                                    app.application_status ===
                                                    'approved'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900'
                                                        : app.application_status ===
                                                            'under_review'
                                                          ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900'
                                                          : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900'
                                                }`}
                                                variant="outline"
                                            >
                                                {app.application_status ||
                                                    'pending'}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="py-4 text-center">
                                            <div className="flex items-center justify-center">
                                                <Switch
                                                    checked={
                                                        app.application_status ===
                                                        'approved'
                                                    }
                                                    onCheckedChange={(
                                                        checked: boolean,
                                                    ) =>
                                                        handleToggleApproval(
                                                            app,
                                                            checked,
                                                        )
                                                    }
                                                    className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-500 cursor-pointer"
                                                    disabled={
                                                        app.application_status ===
                                                        'under_review'
                                                    }
                                                />
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4 text-center">
                                            <span className="text-xs text-slate-600 dark:text-slate-400">
                                                {formatFilipinoTime(
                                                    app.submitted_at,
                                                )}
                                            </span>
                                        </TableCell>

                                        <TableCell className="py-4 text-right pr-6">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 gap-1.5 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 text-xs"
                                                    onClick={() =>
                                                        handleViewApplication(
                                                            app,
                                                        )
                                                    }
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    View Details
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
