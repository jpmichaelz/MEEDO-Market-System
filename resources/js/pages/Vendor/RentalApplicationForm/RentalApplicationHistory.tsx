import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head } from '@inertiajs/react';
import { CheckCircle, Clock, Download, Search, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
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
