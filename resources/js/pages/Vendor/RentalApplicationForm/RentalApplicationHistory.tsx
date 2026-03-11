import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle,
    Clock,
    Download,
    Eye,
    FileDown,
    FileSpreadsheet,
    FileText,
    Filter,
    MapPin,
    Search,
    XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import RentalApplicationButton from './RentalApplicationButton';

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
                        <Card className="mb-6">
                            <CardContent className="p-6">
                                <div className="flex flex-col lg:flex-row gap-4">
                                    {/* Search */}
                                    <div className="flex-1">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                            <Input
                                                placeholder="Search by application number, stall, or name..."
                                                value={searchTerm}
                                                onChange={(e) =>
                                                    setSearchTerm(
                                                        e.target.value,
                                                    )
                                                }
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>

                                    {/* Status Filter */}
                                    <div className="w-full lg:w-48">
                                        <Select
                                            value={statusFilter}
                                            onValueChange={setStatusFilter}
                                        >
                                            <SelectTrigger>
                                                <div className="flex items-center gap-2">
                                                    <Filter className="w-4 h-4" />
                                                    <SelectValue placeholder="Filter by status" />
                                                </div>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">
                                                    All Status
                                                </SelectItem>
                                                <SelectItem value="pending">
                                                    Pending
                                                </SelectItem>
                                                <SelectItem value="under_review">
                                                    Under Review
                                                </SelectItem>
                                                <SelectItem value="approved">
                                                    Approved
                                                </SelectItem>
                                                <SelectItem value="rejected">
                                                    Rejected
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Export Dropdown */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="flex items-center gap-2"
                                            >
                                                <Download className="w-4 h-4" />
                                                Export
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={exportToCSV}
                                            >
                                                <FileSpreadsheet className="w-4 h-4 mr-2" />
                                                Export as CSV
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={exportToPDF}
                                            >
                                                <FileDown className="w-4 h-4 mr-2" />
                                                Export as PDF
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Results Summary */}
                        <div className="mb-4 flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Showing {filteredApplications.length} of{' '}
                                {applications.length} applications
                            </p>
                        </div>

                        {/* Applications Table */}
                        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <Table className="w-full">
                                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="w-[140px] text-[11px] uppercase tracking-wider font-semibold">
                                                Application #
                                            </TableHead>
                                            <TableHead className="min-w-[200px] text-[11px] uppercase tracking-wider font-semibold">
                                                Stall Details
                                            </TableHead>
                                            <TableHead className="w-[100px] text-[11px] uppercase tracking-wider font-semibold">
                                                Stall ID
                                            </TableHead>
                                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                                Date
                                            </TableHead>
                                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Status
                                            </TableHead>
                                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                                Monthly Rent
                                            </TableHead>
                                            <TableHead className="min-w-[180px] text-[11px] uppercase tracking-wider font-semibold">
                                                Submitted By
                                            </TableHead>
                                            <TableHead className="text-center pr-6 w-[100px] text-[11px] uppercase tracking-wider font-semibold">
                                                Actions
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        {filteredApplications.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={8}
                                                    className="h-48 text-center"
                                                >
                                                    <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                                        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                                                            <FileText className="h-8 w-8 text-slate-400" />
                                                        </div>
                                                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                            No applications
                                                            found
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {searchTerm ||
                                                            statusFilter !==
                                                                'all'
                                                                ? 'Try adjusting your filters'
                                                                : "You haven't submitted any rental applications yet"}
                                                        </p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredApplications.map(
                                                (application) => (
                                                    <TableRow
                                                        key={application.id}
                                                        className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                                    >
                                                        <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                                            #
                                                            {
                                                                application.applicationNumber
                                                            }
                                                        </TableCell>

                                                        <TableCell className="py-4">
                                                            <div className="space-y-1">
                                                                <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                                                                    {
                                                                        application.stallNumber
                                                                    }
                                                                </div>
                                                                <div className="text-xs text-muted-foreground hover:text-blue-600 transition-colors cursor-default flex items-center gap-1">
                                                                    <MapPin className="w-3 h-3" />
                                                                    {
                                                                        application.stallLocation
                                                                    }
                                                                </div>
                                                            </div>
                                                        </TableCell>

                                                        <TableCell className="py-4">
                                                            <div className="font-mono text-xs text-slate-600 dark:text-slate-400">
                                                                #
                                                                {
                                                                    application.stallId
                                                                }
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
                                                            {getStatusBadge(
                                                                application.status,
                                                            )}
                                                        </TableCell>

                                                        <TableCell className="py-4">
                                                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                                                                ₱
                                                                {application.monthlyRent.toLocaleString()}
                                                            </span>
                                                        </TableCell>

                                                        <TableCell className="py-4">
                                                            <span className="text-sm text-slate-900 dark:text-slate-100">
                                                                {
                                                                    application.submittedBy
                                                                }
                                                            </span>
                                                        </TableCell>

                                                        <TableCell className="py-4 text-right pr-6">
                                                            <div className="flex items-center justify-end gap-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                                    onClick={() =>
                                                                        viewApplicationDetails(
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
                                                ),
                                            )
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                        {/* Application Details Dialog */}
                        <Dialog
                            open={isDetailsOpen}
                            onOpenChange={setIsDetailsOpen}
                        >
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>
                                        Application Details
                                    </DialogTitle>
                                    <DialogDescription>
                                        Complete information for application #
                                        {selectedApplication?.applicationNumber}
                                    </DialogDescription>
                                </DialogHeader>
                                {selectedApplication && (
                                    <div className="space-y-6">
                                        {/* Status and Basic Info */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">
                                                    Application Number
                                                </label>
                                                <p className="font-medium">
                                                    {
                                                        selectedApplication.applicationNumber
                                                    }
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">
                                                    Status
                                                </label>
                                                <div className="mt-1">
                                                    {getStatusBadge(
                                                        selectedApplication.status,
                                                    )}
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">
                                                    Application Date
                                                </label>
                                                <p className="font-medium">
                                                    {
                                                        selectedApplication.applicationDate
                                                    }
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">
                                                    Monthly Rent
                                                </label>
                                                <p className="font-medium">
                                                    ₱
                                                    {selectedApplication.monthlyRent.toLocaleString()}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Stall Information */}
                                        <div className="border rounded-lg p-4 bg-gray-50">
                                            <h3 className="font-medium mb-3">
                                                Stall Information
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div>
                                                    <label className="text-sm font-medium text-gray-500">
                                                        Stall ID
                                                    </label>
                                                    <p className="font-medium font-mono text-sm">
                                                        #
                                                        {
                                                            selectedApplication.stallId
                                                        }
                                                    </p>
                                                </div>
                                                <div>
                                                    <label className="text-sm font-medium text-gray-500">
                                                        Stall Number
                                                    </label>
                                                    <p className="font-medium">
                                                        {
                                                            selectedApplication.stallNumber
                                                        }
                                                    </p>
                                                </div>
                                                <div>
                                                    <label className="text-sm font-medium text-gray-500">
                                                        Location
                                                    </label>
                                                    <p className="font-medium">
                                                        {
                                                            selectedApplication.stallLocation
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Review Information */}
                                        {selectedApplication.reviewedBy && (
                                            <div className="border rounded-lg p-4 bg-blue-50">
                                                <h3 className="font-medium mb-3">
                                                    Review Information
                                                </h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="text-sm font-medium text-gray-500">
                                                            Reviewed By
                                                        </label>
                                                        <p className="font-medium">
                                                            {
                                                                selectedApplication.reviewedBy
                                                            }
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <label className="text-sm font-medium text-gray-500">
                                                            Review Date
                                                        </label>
                                                        <p className="font-medium">
                                                            {
                                                                selectedApplication.reviewDate
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                                {selectedApplication.notes && (
                                                    <div className="mt-4">
                                                        <label className="text-sm font-medium text-gray-500">
                                                            Notes
                                                        </label>
                                                        <p className="mt-1 text-sm">
                                                            {
                                                                selectedApplication.notes
                                                            }
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Actions */}
                                        <div className="flex justify-end gap-2 pt-4 border-t">
                                            <Button
                                                variant="outline"
                                                onClick={() =>
                                                    setIsDetailsOpen(false)
                                                }
                                            >
                                                CloseW
                                            </Button>
                                            <Button>
                                                <Download className="w-4 h-4 mr-2" />
                                                Download Receipt
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
