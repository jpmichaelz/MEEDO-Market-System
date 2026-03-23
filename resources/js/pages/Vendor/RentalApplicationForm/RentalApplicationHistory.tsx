import { Head } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle,
    Clock,
    Download,
    FileText,
    Hash,
    MapPin,
    PhilippinePeso,
    Search,
    ShieldCheck,
    Store,
    User,
    XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import RentalApplicationButton from './RentalApplicationButton';
import RentalApplicationFilter from './RentalApplicationFilter';
import RentalApplicationTable from './RentalApplicationTable';

interface RentalApplication {
    id: string;
    applicationNumber: string;
    stallId: string; // Database stall_id
    stallNumber: string; // Display stall_number like GYM-15
    stallLocation: string;
    applicationDate: string;
    status: 'pending' | 'approved' | 'rejected' | 'under_review';
    monthlyRent: number;
    submittedBy: string;
    reviewedBy?: string;
    reviewDate?: string;
    notes?: string;
}

interface RentalApplicationHistoryProps {
    vendorData?: {
        name: string;
        address: string;
        birthdate: string;
        sex: string;
        residence: string;
        civilStatus: string;
        occupation: string;
        annualGrossIncome: string;
        contact: string;
        selectedStall: string;
    };
    stalls: Array<{
        id: string;
        name: string;
        status: 'available' | 'occupied';
    }>;
    applications?: RentalApplication[];
}

function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value?: string;
    icon: React.ReactNode;
}) {
    if (!label) return <div />; // placeholder for empty cells

    return (
        <div className="border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                {icon}
                {label}
            </div>
            <div className="text-[11.5px] font-medium text-slate-800 dark:text-slate-200 leading-tight truncate">
                {value || '—'}
            </div>
        </div>
    );
}

export default function RentalApplicationHistory({
    vendorData,
    stalls,
    applications = [],
}: RentalApplicationHistoryProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [selectedApplication, setSelectedApplication] =
        useState<RentalApplication | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);

    // Filter and search logic
    const filteredApplications = useMemo(() => {
        return applications.filter((app) => {
            const matchesSearch =
                searchTerm === '' ||
                app.applicationNumber
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                app.stallNumber
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                app.stallId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                app.submittedBy
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === 'all' || app.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [applications, searchTerm, statusFilter]);

    // Status badge styling
    const getStatusBadge = (status: string) => {
        const styles = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            approved: 'bg-green-100 text-green-800 border-green-200',
            rejected: 'bg-red-100 text-red-800 border-red-200',
            under_review: 'bg-blue-100 text-blue-800 border-blue-200',
        };

        const icons = {
            pending: <Clock className="w-3 h-3" />,
            approved: <CheckCircle className="w-3 h-3" />,
            rejected: <XCircle className="w-3 h-3" />,
            under_review: <Search className="w-3 h-3" />,
        };

        return (
            <Badge
                variant="outline"
                className={styles[status as keyof typeof styles]}
            >
                <span className="flex items-center gap-1">
                    {icons[status as keyof typeof icons]}
                    {status.replace('_', ' ').charAt(0).toUpperCase() +
                        status.replace('_', ' ').slice(1)}
                </span>
            </Badge>
        );
    };

    // Export functions
    const exportToCSV = () => {
        const csv = [
            [
                'Application #',
                'Stall ID',
                'Stall #',
                'Location',
                'Date',
                'Status',
                'Monthly Rent',
                'Submitted By',
            ],
            ...filteredApplications.map((app) => [
                app.applicationNumber,
                app.stallId,
                app.stallNumber,
                app.stallLocation,
                app.applicationDate,
                app.status,
                app.monthlyRent.toString(),
                app.submittedBy,
            ]),
        ]
            .map((row) => row.join(','))
            .join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'rental-applications-history.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const exportToPDF = () => {
        // This would typically use a PDF library like jsPDF
        // For now, we'll create a simple text export
        const text = filteredApplications
            .map(
                (app) =>
                    `Application #: ${app.applicationNumber}\n` +
                    `Stall ID: ${app.stallId}\n` +
                    `Stall #: ${app.stallNumber}\n` +
                    `Location: ${app.stallLocation}\n` +
                    `Date: ${app.applicationDate}\n` +
                    `Status: ${app.status}\n` +
                    `Monthly Rent: ₱${app.monthlyRent.toLocaleString()}\n` +
                    `Submitted By: ${app.submittedBy}\n` +
                    '---\n',
            )
            .join('\n');

        const blob = new Blob([text], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'rental-applications-history.txt';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const viewApplicationDetails = (application: RentalApplication) => {
        setSelectedApplication(application);
        setIsDetailsOpen(true);
        setCurrentPage(1);
    };

    const resetPageOnClose = (newOpen: boolean) => {
        setIsDetailsOpen(newOpen);
        if (!newOpen) setCurrentPage(1);
    };

    return (
        <AppSidebarLayout>
            <Head title="Rental Application History" />
            <div className="min-h-screen bg-gray-50 py-4 sm:py-8 w-full lg:py-10">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="max-w-7xl mx-auto">
                        {/* Header */}
                        <div className="mb-3 border-2 p-6 rounded-xl">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h1 className="text-1xl sm:text-2xl font-bold text-gray-900">
                                        Rental Application History
                                    </h1>
                                    <p className="text-gray-500 mt-1 text-md">
                                        View and manage your rental application
                                        submissions
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <RentalApplicationButton
                                        vendorData={vendorData}
                                        stalls={stalls}
                                        buttonText="Rental Application"
                                        variant="default"
                                        className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 duration-200 cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Filters and Search */}
                        <RentalApplicationFilter
                            searchTerm={searchTerm}
                            setSearchTerm={setSearchTerm}
                            statusFilter={statusFilter}
                            setStatusFilter={setStatusFilter}
                            onExportCSV={exportToCSV}
                            onExportPDF={exportToPDF}
                        />

                        {/* Results Summary */}
                        <div className="mb-4 flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Showing {filteredApplications.length} of{' '}
                                {applications.length} applications
                            </p>
                        </div>

                        {/* Applications Table */}
                        <RentalApplicationTable
                            applications={filteredApplications}
                            searchTerm={searchTerm}
                            statusFilter={statusFilter}
                            onViewDetails={viewApplicationDetails}
                            getStatusBadge={getStatusBadge}
                        />

                        {/* Application Details Dialog */}
                        <Dialog
                            open={isDetailsOpen}
                            onOpenChange={resetPageOnClose}
                        >
                            <DialogContent className="!w-[70vw] !max-w-[1300px] !h-[90vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                                {/* Header ─ very compact */}
                                <DialogHeader className="px-4 py-2 bg-gradient-to-r from-slate-300 to-slate-200 dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div
                                            className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                                                selectedApplication?.status ===
                                                'approved'
                                                    ? 'bg-green-500'
                                                    : selectedApplication?.status ===
                                                        'pending'
                                                      ? 'bg-yellow-500'
                                                      : selectedApplication?.status ===
                                                          'rejected'
                                                        ? 'bg-red-500'
                                                        : 'bg-blue-500'
                                            }`}
                                        >
                                            <FileText
                                                size={14}
                                                className="text-white"
                                            />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <DialogTitle className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                                                {
                                                    selectedApplication?.applicationNumber
                                                }
                                            </DialogTitle>
                                            <div className="flex items-center gap-2 text-[9px] text-slate-500">
                                                <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                                    #{selectedApplication?.id}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar size={9} />{' '}
                                                    {
                                                        selectedApplication?.applicationDate
                                                    }
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                                        <span className="font-medium">
                                            Application Details
                                        </span>
                                    </div>
                                </DialogHeader>

                                {/* Main content */}
                                <div className="flex-1 overflow-hidden bg-slate-50/40 dark:bg-transparent p-3">
                                    <div className="h-full flex flex-col overflow-y-auto">
                                        {/* Single compact grid – no section headers */}
                                        <div className="grid grid-cols-3 gap-2 text-[11px]">
                                            <DetailRow
                                                label="Application Number"
                                                value={
                                                    selectedApplication?.applicationNumber
                                                }
                                                icon={<Hash size={13} />}
                                            />
                                            <DetailRow
                                                label="Application Date"
                                                value={
                                                    selectedApplication?.applicationDate
                                                }
                                                icon={<Calendar size={13} />}
                                            />
                                            <DetailRow
                                                label="Monthly Rent"
                                                value={
                                                    selectedApplication?.monthlyRent
                                                        ? `₱${selectedApplication.monthlyRent.toLocaleString()}`
                                                        : '—'
                                                }
                                                icon={
                                                    <PhilippinePeso size={13} />
                                                }
                                            />
                                            <DetailRow
                                                label="Stall ID"
                                                value={
                                                    selectedApplication?.stallId
                                                        ? `#${selectedApplication.stallId}`
                                                        : '—'
                                                }
                                                icon={<Hash size={13} />}
                                            />
                                            <DetailRow
                                                label="Stall Number"
                                                value={
                                                    selectedApplication?.stallNumber
                                                }
                                                icon={<Store size={13} />}
                                            />
                                            <DetailRow
                                                label="Location"
                                                value={
                                                    selectedApplication?.stallLocation
                                                }
                                                icon={<MapPin size={13} />}
                                            />
                                            <DetailRow
                                                label="Submitted By"
                                                value={
                                                    selectedApplication?.submittedBy
                                                }
                                                icon={<User size={13} />}
                                            />
                                            <DetailRow
                                                label="Reviewed By"
                                                value={
                                                    selectedApplication?.reviewedBy ||
                                                    '—'
                                                }
                                                icon={<User size={13} />}
                                            />
                                            <DetailRow
                                                label="Review Date"
                                                value={
                                                    selectedApplication?.reviewDate ||
                                                    '—'
                                                }
                                                icon={<Calendar size={13} />}
                                            />
                                        </div>

                                        {/* Notes Section */}
                                        {selectedApplication?.notes && (
                                            <div className="mt-4">
                                                <div className="border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-3 rounded-md">
                                                    <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                                                        <FileText size={13} />
                                                        Notes
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                                                        {(() => {
                                                            try {
                                                                const notesData =
                                                                    JSON.parse(
                                                                        selectedApplication.notes,
                                                                    );
                                                                return Object.entries(
                                                                    notesData,
                                                                ).map(
                                                                    ([
                                                                        key,
                                                                        value,
                                                                    ]) => (
                                                                        <DetailRow
                                                                            key={
                                                                                key
                                                                            }
                                                                            label={key
                                                                                .replace(
                                                                                    /([A-Z])/g,
                                                                                    ' $1',
                                                                                )
                                                                                .trim()}
                                                                            value={String(
                                                                                value,
                                                                            )}
                                                                            icon={
                                                                                <FileText
                                                                                    size={
                                                                                        13
                                                                                    }
                                                                                />
                                                                            }
                                                                        />
                                                                    ),
                                                                );
                                                            } catch (e) {
                                                                console.error(
                                                                    'Failed to parse notes JSON:',
                                                                    e,
                                                                );
                                                                return (
                                                                    <DetailRow
                                                                        label="Error"
                                                                        value="Error displaying notes."
                                                                        icon={
                                                                            <XCircle
                                                                                size={
                                                                                    13
                                                                                }
                                                                            />
                                                                        }
                                                                    />
                                                                );
                                                            }
                                                        })()}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Approval status block – compact */}
                                        <div className="mt-4 border-t border-slate-200 dark:border-slate-700 pt-3">
                                            <div
                                                className={`p-3 rounded-lg border ${
                                                    selectedApplication?.status ===
                                                    'approved'
                                                        ? 'bg-green-100 border-green-300 dark:bg-green-950/30 dark:border-green-700'
                                                        : selectedApplication?.status ===
                                                            'rejected'
                                                          ? 'bg-red-50/70 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                                                          : 'bg-amber-50/70 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <ShieldCheck
                                                            size={18}
                                                            className={
                                                                selectedApplication?.status ===
                                                                'approved'
                                                                    ? 'text-green-600'
                                                                    : selectedApplication?.status ===
                                                                        'rejected'
                                                                      ? 'text-red-600'
                                                                      : 'text-amber-600'
                                                            }
                                                        />
                                                        <span className="font-semibold text-sm">
                                                            Approval Status
                                                        </span>
                                                    </div>
                                                    <Badge
                                                        variant="outline"
                                                        className="text-xs px-2.5 py-0.5 font-bold uppercase"
                                                    >
                                                        {selectedApplication?.status ||
                                                            'Pending'}
                                                    </Badge>
                                                </div>

                                                {selectedApplication?.status ===
                                                    'approved' &&
                                                    selectedApplication?.reviewDate && (
                                                        <div className="mt-2.5 pt-2.5 border-t border-emerald-100 dark:border-emerald-900/40 text-[10px] text-slate-600 dark:text-slate-400 grid grid-cols-2 gap-2">
                                                            <div>
                                                                Reviewed by:{' '}
                                                                <span className="font-medium text-slate-800 dark:text-slate-200">
                                                                    {
                                                                        selectedApplication.reviewedBy
                                                                    }
                                                                </span>
                                                            </div>
                                                            <div className="text-right">
                                                                Date:{' '}
                                                                <span className="font-medium text-slate-800 dark:text-slate-200">
                                                                    {
                                                                        selectedApplication.reviewDate
                                                                    }
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}

                                                {selectedApplication?.status ===
                                                    'rejected' &&
                                                    selectedApplication?.notes && (
                                                        <div className="mt-2.5 pt-2 border-t border-red-100 dark:border-red-900/40">
                                                            <div className="text-[10px] font-medium text-red-700 dark:text-red-300 mb-1">
                                                                Rejection Reason
                                                            </div>
                                                            <p className="text-[11px] text-red-800 dark:text-red-200 bg-red-50/50 dark:bg-red-950/30 p-2 rounded border border-red-200/60 dark:border-red-800/40">
                                                                {
                                                                    selectedApplication.notes
                                                                }
                                                            </p>
                                                        </div>
                                                    )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex justify-end gap-2 pt-4 border-t mt-auto">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setIsDetailsOpen(false)
                                                }
                                                className="h-8 px-3 text-xs hover:bg-red-200 cursor-pointer duration-200"
                                            >
                                                Close
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-800 cursor-pointer duration-200"
                                            >
                                                <Download className="w-3 h-3 mr-1" />
                                                Download Receipt
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
