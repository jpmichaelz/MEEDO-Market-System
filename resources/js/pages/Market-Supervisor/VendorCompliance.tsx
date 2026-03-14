import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    CheckCircle,
    Clock,
    DollarSign,
    Eye,
    FileWarning,
    Mail,
    MapPin,
    Phone,
    Search,
    TrendingUp,
    User,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Vendor Compliance',
        href: '/market-supervisor/vendor-compliance',
    },
];

// Mock vendor data
const mockVendors = [
    {
        id: 1,
        vendorName: 'Juan Santos',
        stallNumber: 'A-12',
        paymentStatus: 'Paid',
        violationCount: 0,
        utilizationRate: 95,
        complianceScore: 92,
        complianceLevel: 'High',
        contact: '09123456789',
        email: 'juan.santos@email.com',
    },
    {
        id: 2,
        vendorName: 'Maria Reyes',
        stallNumber: 'B-08',
        paymentStatus: 'Pending',
        violationCount: 2,
        utilizationRate: 78,
        complianceScore: 68,
        complianceLevel: 'Medium',
        contact: '09123456790',
        email: 'maria.reyes@email.com',
    },
    {
        id: 3,
        vendorName: 'Carlos Mendoza',
        stallNumber: 'C-15',
        paymentStatus: 'Overdue',
        violationCount: 5,
        utilizationRate: 45,
        complianceScore: 35,
        complianceLevel: 'Low',
        contact: '09123456791',
        email: 'carlos.mendoza@email.com',
    },
    {
        id: 4,
        vendorName: 'Elena Cruz',
        stallNumber: 'A-03',
        paymentStatus: 'Paid',
        violationCount: 1,
        utilizationRate: 88,
        complianceScore: 85,
        complianceLevel: 'High',
        contact: '09123456792',
        email: 'elena.cruz@email.com',
    },
    {
        id: 5,
        vendorName: 'Roberto Tan',
        stallNumber: 'D-22',
        paymentStatus: 'Paid',
        violationCount: 3,
        utilizationRate: 62,
        complianceScore: 58,
        complianceLevel: 'Medium',
        contact: '09123456793',
        email: 'roberto.tan@email.com',
    },
    {
        id: 6,
        vendorName: 'Linda Martinez',
        stallNumber: 'B-11',
        paymentStatus: 'Overdue',
        violationCount: 7,
        utilizationRate: 30,
        complianceScore: 25,
        complianceLevel: 'Low',
        contact: '09123456794',
        email: 'linda.martinez@email.com',
    },
    {
        id: 7,
        vendorName: 'Antonio Garcia',
        stallNumber: 'C-07',
        paymentStatus: 'Paid',
        violationCount: 0,
        utilizationRate: 92,
        complianceScore: 90,
        complianceLevel: 'High',
        contact: '09123456795',
        email: 'antonio.garcia@email.com',
    },
    {
        id: 8,
        vendorName: 'Rosa Flores',
        stallNumber: 'A-18',
        paymentStatus: 'Pending',
        violationCount: 4,
        utilizationRate: 55,
        complianceScore: 48,
        complianceLevel: 'Medium',
        contact: '09123456796',
        email: 'rosa.flores@email.com',
    },
];

export default function VendorCompliance() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedComplianceLevel, setSelectedComplianceLevel] =
        useState('all');
    const [selectedVendor, setSelectedVendor] = useState<
        (typeof mockVendors)[0] | null
    >(null);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    // Calculate compliance summary
    const complianceSummary = useMemo(() => {
        const high = mockVendors.filter(
            (v) => v.complianceLevel === 'High',
        ).length;
        const medium = mockVendors.filter(
            (v) => v.complianceLevel === 'Medium',
        ).length;
        const low = mockVendors.filter(
            (v) => v.complianceLevel === 'Low',
        ).length;
        return { high, medium, low };
    }, []);

    // Filter vendors based on search and compliance level
    const filteredVendors = useMemo(() => {
        return mockVendors.filter((vendor) => {
            const matchesSearch = vendor.vendorName
                .toLowerCase()
                .includes(searchTerm.toLowerCase());
            const matchesCompliance =
                selectedComplianceLevel === 'all' ||
                vendor.complianceLevel === selectedComplianceLevel;
            return matchesSearch && matchesCompliance;
        });
    }, [searchTerm, selectedComplianceLevel]);

    const handleViewDetails = (vendor: (typeof mockVendors)[0]) => {
        setSelectedVendor(vendor);
    };

    const handleSendReminder = (vendorName: string) => {
        setToastMessage(`SMS reminder sent to ${vendorName} (prototype only)`);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    const getComplianceBadgeColor = (level: string) => {
        switch (level) {
            case 'High':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'Medium':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'Low':
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getPaymentStatusColor = (status: string) => {
        switch (status) {
            case 'Paid':
                return 'text-green-600 bg-green-50';
            case 'Pending':
                return 'text-yellow-600 bg-yellow-50';
            case 'Overdue':
                return 'text-red-600 bg-red-50';
            default:
                return 'text-gray-600 bg-gray-50';
        }
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Vendor Compliance Monitoring" />

            <div className="min-h-screen bg-gray-50 p-4">
                {/* Page Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <FileWarning className="w-6 h-6 text-blue-600" />
                        Vendor Compliance Monitoring
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Market Supervisor Dashboard
                    </p>
                </div>

                {/* Compliance Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">
                                    High Compliance
                                </p>
                                <p className="text-2xl font-bold text-green-600 mt-1">
                                    {complianceSummary.high}
                                </p>
                                <p className="text-xs text-gray-500">Vendors</p>
                            </div>
                            <div className="bg-green-100 rounded-full p-2">
                                <CheckCircle className="w-5 h-5 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">
                                    Medium Compliance
                                </p>
                                <p className="text-2xl font-bold text-yellow-600 mt-1">
                                    {complianceSummary.medium}
                                </p>
                                <p className="text-xs text-gray-500">Vendors</p>
                            </div>
                            <div className="bg-yellow-100 rounded-full p-2">
                                <Clock className="w-5 h-5 text-yellow-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">
                                    Low Compliance
                                </p>
                                <p className="text-2xl font-bold text-red-600 mt-1">
                                    {complianceSummary.low}
                                </p>
                                <p className="text-xs text-gray-500">Vendors</p>
                            </div>
                            <div className="bg-red-100 rounded-full p-2">
                                <AlertCircle className="w-5 h-5 text-red-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Filter */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 mb-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search vendor name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                        </div>
                        <select
                            value={selectedComplianceLevel}
                            onChange={(e) =>
                                setSelectedComplianceLevel(e.target.value)
                            }
                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="all">All Compliance Levels</option>
                            <option value="High">High Compliance</option>
                            <option value="Medium">Medium Compliance</option>
                            <option value="Low">Low Compliance</option>
                        </select>
                    </div>
                </div>

                {/* Vendor Compliance Table */}
                <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                        <Table className="w-full">
                            <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50 sticky top-0 z-10">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="min-w-[180px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                        Vendor Name
                                    </TableHead>
                                    <TableHead className="min-w-[100px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                        Stall
                                    </TableHead>
                                    <TableHead className="min-w-[100px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                        Payment
                                    </TableHead>
                                    <TableHead className="min-w-[80px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                        Violations
                                    </TableHead>
                                    <TableHead className="min-w-[120px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                        Utilization
                                    </TableHead>
                                    <TableHead className="min-w-[100px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                        Score
                                    </TableHead>
                                    <TableHead className="min-w-[100px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                        Level
                                    </TableHead>
                                    <TableHead className="text-center pr-3 min-w-[120px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredVendors.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="h-32 text-center"
                                        >
                                            <div className="flex flex-col items-center justify-center py-6 opacity-60">
                                                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full mb-2">
                                                    <Search className="h-6 w-6 text-slate-400" />
                                                </div>
                                                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                    No records found
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Try adjusting your search or
                                                    filters.
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredVendors.map((vendor) => (
                                        <TableRow
                                            key={vendor.id}
                                            className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                        >
                                            <TableCell className="py-2 px-3">
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-6 w-6 border border-slate-200 dark:border-slate-800">
                                                        <AvatarFallback className="bg-blue-50 text-blue-700 text-[8px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                            {vendor.vendorName
                                                                .split(' ')
                                                                .map(
                                                                    (n) => n[0],
                                                                )
                                                                .join('')
                                                                .toUpperCase()}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 tracking-tight">
                                                        {vendor.vendorName}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 px-3">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 text-slate-400" />
                                                    <span className="text-xs text-slate-900 dark:text-slate-100">
                                                        {vendor.stallNumber}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 px-3 text-center">
                                                <Badge
                                                    className={`text-[8px] font-bold ${
                                                        vendor.paymentStatus ===
                                                        'Paid'
                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900'
                                                            : vendor.paymentStatus ===
                                                                'Pending'
                                                              ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900'
                                                              : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900'
                                                    }`}
                                                    variant="outline"
                                                >
                                                    {vendor.paymentStatus}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="py-2 px-3 text-center">
                                                <div className="flex items-center justify-center gap-1">
                                                    {vendor.violationCount >
                                                    0 ? (
                                                        <>
                                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                                            <span className="text-xs font-medium text-red-600">
                                                                {
                                                                    vendor.violationCount
                                                                }
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <CheckCircle className="h-3 w-3 text-emerald-500" />
                                                            <span className="text-xs font-medium text-emerald-600">
                                                                {
                                                                    vendor.violationCount
                                                                }
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 px-3">
                                                <div className="flex items-center gap-1">
                                                    <div className="w-12 bg-slate-200 rounded-full h-1.5">
                                                        <div
                                                            className={`h-1.5 rounded-full ${
                                                                vendor.utilizationRate >=
                                                                80
                                                                    ? 'bg-emerald-500'
                                                                    : vendor.utilizationRate >=
                                                                        50
                                                                      ? 'bg-amber-500'
                                                                      : 'bg-red-500'
                                                            }`}
                                                            style={{
                                                                width: `${vendor.utilizationRate}%`,
                                                            }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-xs text-slate-900 dark:text-slate-100">
                                                        {vendor.utilizationRate}
                                                        %
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 px-3 text-center">
                                                <div className="flex items-center justify-center gap-1">
                                                    <TrendingUp className="h-3 w-3 text-slate-400" />
                                                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                        {vendor.complianceScore}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 px-3 text-center">
                                                <Badge
                                                    className={`text-[8px] font-bold ${
                                                        vendor.complianceLevel ===
                                                        'High'
                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900'
                                                            : vendor.complianceLevel ===
                                                                'Medium'
                                                              ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900'
                                                              : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900'
                                                    }`}
                                                    variant="outline"
                                                >
                                                    {vendor.complianceLevel}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="py-2 px-3 text-right pr-3">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                        onClick={() =>
                                                            handleViewDetails(
                                                                vendor,
                                                            )
                                                        }
                                                    >
                                                        <Eye className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-2 text-[8px] hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950"
                                                        onClick={() =>
                                                            handleSendReminder(
                                                                vendor.vendorName,
                                                            )
                                                        }
                                                    >
                                                        Send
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

                {/* Vendor Details Modal */}
                {selectedVendor && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                            <div className="flex items-center justify-between p-6 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-900">
                                    Vendor Details
                                </h2>
                                <button
                                    onClick={() => setSelectedVendor(null)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="flex items-center space-x-3">
                                    <User className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Vendor Name
                                        </p>
                                        <p className="font-medium text-gray-900">
                                            {selectedVendor.vendorName}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <MapPin className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Stall
                                        </p>
                                        <p className="font-medium text-gray-900">
                                            {selectedVendor.stallNumber}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <DollarSign className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Payment Status
                                        </p>
                                        <span
                                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(selectedVendor.paymentStatus)}`}
                                        >
                                            {selectedVendor.paymentStatus}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <AlertTriangle className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Violations
                                        </p>
                                        <p className="font-medium text-gray-900">
                                            {selectedVendor.violationCount}{' '}
                                            violations
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <TrendingUp className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Stall Utilization
                                        </p>
                                        <p className="font-medium text-gray-900">
                                            {selectedVendor.utilizationRate}%
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <CheckCircle className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Compliance Level
                                        </p>
                                        <span
                                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getComplianceBadgeColor(selectedVendor.complianceLevel)}`}
                                        >
                                            {selectedVendor.complianceLevel}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <Phone className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Contact
                                        </p>
                                        <p className="font-medium text-gray-900">
                                            {selectedVendor.contact}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <Mail className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Email
                                        </p>
                                        <p className="font-medium text-gray-900">
                                            {selectedVendor.email}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end p-6 border-t border-gray-200">
                                <button
                                    onClick={() => setSelectedVendor(null)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Toast Notification */}
                {showToast && (
                    <div className="fixed bottom-4 right-4 bg-gray-800 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span>{toastMessage}</span>
                    </div>
                )}
            </div>
        </AppSidebarLayout>
    );
}
