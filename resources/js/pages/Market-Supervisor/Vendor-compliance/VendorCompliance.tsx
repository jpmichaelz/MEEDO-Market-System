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
    Store,
    TrendingUp,
    User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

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
        violationCount: 3,
        utilizationRate: 95,
        complianceScore: 72,
        complianceLevel: 'Medium',
        contact: '09123456789',
        email: 'juan.santos@email.com',
        establishment: 'Public Market',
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
        establishment: 'Public Gymnasium',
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
        establishment: 'Bus Terminal',
    },
    {
        id: 4,
        vendorName: 'Elena Cruz',
        stallNumber: 'A-03',
        paymentStatus: 'Paid',
        violationCount: 6,
        utilizationRate: 88,
        complianceScore: 42,
        complianceLevel: 'Medium',
        contact: '09123456792',
        email: 'elena.cruz@email.com',
        establishment: 'Public Market',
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
        establishment: 'Bus Terminal',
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
        establishment: 'Public Gymnasium',
    },
    {
        id: 7,
        vendorName: 'Antonio Garcia',
        stallNumber: 'C-07',
        paymentStatus: 'Paid',
        violationCount: 4,
        utilizationRate: 92,
        complianceScore: 65,
        complianceLevel: 'Medium',
        contact: '09123456795',
        email: 'antonio.garcia@email.com',
        establishment: 'Public Market',
    },
    {
        id: 8,
        vendorName: 'Rosa Flores',
        stallNumber: 'A-18',
        paymentStatus: 'Pending',
        violationCount: 8,
        utilizationRate: 55,
        complianceScore: 28,
        complianceLevel: 'Low',
        contact: '09123456796',
        email: 'rosa.flores@email.com',
        establishment: 'Public Market',
    },
    {
        id: 9,
        vendorName: 'Felipe Del Rosario',
        stallNumber: 'E-05',
        paymentStatus: 'Paid',
        violationCount: 0,
        utilizationRate: 98,
        complianceScore: 95,
        complianceLevel: 'High',
        contact: '09123456797',
        email: 'felipe.delrosario@email.com',
        establishment: 'Public Market',
    },
    {
        id: 10,
        vendorName: 'Carmen Santiago',
        stallNumber: 'F-12',
        paymentStatus: 'Paid',
        violationCount: 1,
        utilizationRate: 94,
        complianceScore: 88,
        complianceLevel: 'High',
        contact: '09123456798',
        email: 'carmen.santiago@email.com',
        establishment: 'Public Gymnasium',
    },
];

export default function VendorCompliance() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedComplianceLevel, setSelectedComplianceLevel] =
        useState('all');
    const [selectedEstablishment, setSelectedEstablishment] = useState('all');
    const [selectedViolationFilter, setSelectedViolationFilter] =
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

    // Filter vendors based on search, compliance level, establishment, and violations
    const filteredVendors = useMemo(() => {
        return mockVendors.filter((vendor) => {
            const matchesSearch = vendor.vendorName
                .toLowerCase()
                .includes(searchTerm.toLowerCase());
            const matchesCompliance =
                selectedComplianceLevel === 'all' ||
                vendor.complianceLevel === selectedComplianceLevel;
            const matchesEstablishment =
                selectedEstablishment === 'all' ||
                vendor.establishment === selectedEstablishment;
            const matchesViolations =
                selectedViolationFilter === 'all' ||
                (selectedViolationFilter === 'high' &&
                    vendor.violationCount >= 5) ||
                (selectedViolationFilter === 'medium' &&
                    vendor.violationCount >= 2 &&
                    vendor.violationCount < 5) ||
                (selectedViolationFilter === 'low' &&
                    vendor.violationCount < 2);
            return (
                matchesSearch &&
                matchesCompliance &&
                matchesEstablishment &&
                matchesViolations
            );
        });
    }, [
        searchTerm,
        selectedComplianceLevel,
        selectedEstablishment,
        selectedViolationFilter,
    ]);

    const handleViewDetails = (vendor: (typeof mockVendors)[0]) => {
        setSelectedVendor(vendor);
        setShowToast(true);
        setToastMessage(`Viewing details for ${vendor.vendorName}`);
        setTimeout(() => setShowToast(false), 3000);
    };

    const handleSendWarning = (vendor: (typeof mockVendors)[0]) => {
        setShowToast(true);
        setToastMessage(
            `Warning notice sent to ${vendor.vendorName} (Stall ${vendor.stallNumber})`,
        );
        setTimeout(() => setShowToast(false), 3000);
    };

    const handleIssuePenalty = (vendor: (typeof mockVendors)[0]) => {
        setShowToast(true);
        setToastMessage(
            `Penalty issued to ${vendor.vendorName} for low compliance`,
        );
        setTimeout(() => setShowToast(false), 3000);
    };

    const handleSendReminder = (vendor: (typeof mockVendors)[0]) => {
        setShowToast(true);
        setToastMessage(
            `Reminder sent to ${vendor.vendorName} to improve compliance`,
        );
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

            <div className="min-h-screen bg-slate-100 dark:bg-gray-900 p-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Page Header */}
                        <div className="p-6 border-b border-slate-200/50 dark:border-gray-700/50">
                            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                <FileWarning className="w-6 h-6 text-blue-600" />
                                Vendor Compliance Monitoring
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Market Supervisor Dashboard
                            </p>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Compliance Summary Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {/* High Compliance */}
                                <div className="rounded-xl border border-green-200 bg-green-50 p-5 shadow-sm hover:shadow-md transition">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-green-700">
                                                High Compliance
                                            </p>
                                            <p className="text-2xl font-bold text-green-600 mt-1">
                                                {complianceSummary.high}
                                            </p>
                                            <p className="text-xs text-green-700/70 mt-1">
                                                Vendors
                                            </p>
                                        </div>

                                        <div className="bg-white rounded-xl p-3 shadow-sm">
                                            <CheckCircle className="w-6 h-6 text-green-600" />
                                        </div>
                                    </div>
                                </div>

                                {/* Medium Compliance */}
                                <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5 shadow-sm hover:shadow-md transition">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-yellow-700">
                                                Medium Compliance
                                            </p>
                                            <p className="text-2xl font-bold text-yellow-600 mt-1">
                                                {complianceSummary.medium}
                                            </p>
                                            <p className="text-xs text-yellow-700/70 mt-1">
                                                Vendors
                                            </p>
                                        </div>

                                        <div className="bg-white rounded-xl p-3 shadow-sm">
                                            <Clock className="w-6 h-6 text-yellow-600" />
                                        </div>
                                    </div>
                                </div>

                                {/* Low Compliance */}
                                <div className="rounded-xl border border-red-200 bg-red-50 p-5 shadow-sm hover:shadow-md transition">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-red-700">
                                                Low Compliance
                                            </p>
                                            <p className="text-2xl font-bold text-red-600 mt-1">
                                                {complianceSummary.low}
                                            </p>
                                            <p className="text-xs text-red-700/70 mt-1">
                                                Vendors
                                            </p>
                                        </div>

                                        <div className="bg-white rounded-xl p-3 shadow-sm">
                                            <AlertCircle className="w-6 h-6 text-red-600" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Search and Filter */}
                            <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 p-3 backdrop-blur-sm transition-colors duration-300">
                                <div className="flex flex-col gap-3">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 dark:text-blue-500 w-4 h-4" />
                                        <input
                                            type="text"
                                            placeholder="Search vendor name..."
                                            value={searchTerm}
                                            onChange={(e) =>
                                                setSearchTerm(e.target.value)
                                            }
                                            className="w-full pl-9 pr-3 py-2 text-sm border border-blue-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white/90 dark:bg-[#1E293B] text-blue-900 dark:text-blue-100"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        <select
                                            value={selectedEstablishment}
                                            onChange={(e) =>
                                                setSelectedEstablishment(
                                                    e.target.value,
                                                )
                                            }
                                            className="px-3 py-2 text-sm border border-blue-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white/90 dark:bg-[#1E293B] text-blue-900 dark:text-blue-100"
                                        >
                                            <option value="all">
                                                All Establishments
                                            </option>
                                            <option value="Public Market">
                                                Public Market
                                            </option>
                                            <option value="Public Gymnasium">
                                                Public Gymnasium
                                            </option>
                                            <option value="Bus Terminal">
                                                Bus Terminal
                                            </option>
                                        </select>
                                        <select
                                            value={selectedViolationFilter}
                                            onChange={(e) =>
                                                setSelectedViolationFilter(
                                                    e.target.value,
                                                )
                                            }
                                            className="px-3 py-2 text-sm border border-blue-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white/90 dark:bg-[#1E293B] text-blue-900 dark:text-blue-100"
                                        >
                                            <option value="all">
                                                All Violation Levels
                                            </option>
                                            <option value="high">
                                                High Violations (5+)
                                            </option>
                                            <option value="medium">
                                                Medium Violations (2-4)
                                            </option>
                                            <option value="low">
                                                Low Violations (0-1)
                                            </option>
                                        </select>
                                        <select
                                            value={selectedComplianceLevel}
                                            onChange={(e) =>
                                                setSelectedComplianceLevel(
                                                    e.target.value,
                                                )
                                            }
                                            className="px-3 py-2 text-sm border border-blue-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white/90 dark:bg-[#1E293B] text-blue-900 dark:text-blue-100"
                                        >
                                            <option value="all">
                                                All Compliance Levels
                                            </option>
                                            <option value="High">
                                                High Compliance
                                            </option>
                                            <option value="Medium">
                                                Medium Compliance
                                            </option>
                                            <option value="Low">
                                                Low Compliance
                                            </option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Vendor Compliance Table */}
                            <div className="rounded-md border border-slate-200/50 dark:border-gray-700/50 bg-slate-50/80 dark:bg-gray-800/80 shadow-sm overflow-hidden backdrop-blur-sm transition-colors duration-300">
                                {/* Desktop Table View */}
                                <div className="hidden lg:block overflow-x-auto">
                                    <Table className="w-full">
                                        <TableHeader className="bg-slate-100/50 dark:bg-gray-800/50 sticky top-0 z-10 transition-colors duration-300">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="min-w-[180px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                                    Vendor Name
                                                </TableHead>
                                                <TableHead className="min-w-[100px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                                    Stall
                                                </TableHead>
                                                <TableHead className="min-w-[120px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                                    Establishment
                                                </TableHead>
                                                <TableHead className="min-w-[80px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                                    Violations
                                                </TableHead>
                                                <TableHead className="min-w-[100px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                                    Score
                                                </TableHead>
                                                <TableHead className="min-w-[100px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                                    Level
                                                </TableHead>
                                                <TableHead className="text-center pr-3 min-w-[10px] text-[12px] uppercase tracking-wider font-semibold py-3 px-4">
                                                    Actions
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredVendors.length === 0 ? (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={6}
                                                        className="h-32 text-center"
                                                    >
                                                        <div className="flex flex-col items-center justify-center py-6 opacity-60">
                                                            <div className="bg-blue-100/50 dark:bg-blue-900/30 p-3 rounded-full mb-2">
                                                                <Search className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                                                            </div>
                                                            <p className="text-xs font-semibold text-blue-900 dark:text-blue-100">
                                                                No records found
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                Try adjusting
                                                                your search or
                                                                filters.
                                                            </p>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                filteredVendors.map(
                                                    (vendor) => (
                                                        <TableRow
                                                            key={vendor.id}
                                                            className="group transition-colors hover:bg-blue-50/50 dark:hover:bg-blue-900/20 duration-200"
                                                        >
                                                            <TableCell className="py-3 px-4">
                                                                <div className="flex items-center gap-2">
                                                                    <Avatar className="h-7 w-7 border border-blue-200/50 dark:border-blue-500/20">
                                                                        <AvatarFallback className="bg-blue-50 text-blue-700 text-[10px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                                            {vendor.vendorName
                                                                                .split(
                                                                                    ' ',
                                                                                )
                                                                                .map(
                                                                                    (
                                                                                        n,
                                                                                    ) =>
                                                                                        n[0],
                                                                                )
                                                                                .join(
                                                                                    '',
                                                                                )
                                                                                .toUpperCase()}
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                    <span className="font-semibold text-sm text-blue-900 dark:text-blue-100 tracking-tight">
                                                                        {
                                                                            vendor.vendorName
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-3 px-4">
                                                                <div className="flex items-center gap-1">
                                                                    <MapPin className="h-4 w-4 text-blue-400 dark:text-blue-500" />
                                                                    <span className="text-sm text-blue-900 dark:text-blue-100">
                                                                        {
                                                                            vendor.stallNumber
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-3 px-4">
                                                                <div className="flex items-center gap-1">
                                                                    <Store className="h-4 w-4 text-blue-400 dark:text-blue-500" />
                                                                    <span className="text-sm text-blue-900 dark:text-blue-100">
                                                                        {
                                                                            vendor.establishment
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-3 px-4 text-center">
                                                                <div className="flex items-center justify-center gap-1">
                                                                    {vendor.violationCount >
                                                                    0 ? (
                                                                        <>
                                                                            <AlertTriangle className="h-4 w-4 text-red-500" />
                                                                            <span className="text-sm font-medium text-red-600">
                                                                                {
                                                                                    vendor.violationCount
                                                                                }
                                                                            </span>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                                                                            <span className="text-sm font-medium text-emerald-600">
                                                                                {
                                                                                    vendor.violationCount
                                                                                }
                                                                            </span>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-3 px-4 text-center">
                                                                <div className="flex items-center justify-center gap-1">
                                                                    <TrendingUp className="h-4 w-4 text-slate-400" />
                                                                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                                        {
                                                                            vendor.complianceScore
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-3 px-4 text-center">
                                                                <Badge
                                                                    className={`text-[10px] font-bold ${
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
                                                                    {
                                                                        vendor.complianceLevel
                                                                    }
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell className="py-3 px-4 text-center pr-4">
                                                                <div className="flex items-center justify-center">
                                                                    {/* View (always enabled) */}
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                                                                        onClick={() =>
                                                                            handleViewDetails(
                                                                                vendor,
                                                                            )
                                                                        }
                                                                        title="View Vendor Details"
                                                                    >
                                                                        <Eye className="h-6 w-6" />
                                                                    </Button>

                                                                    {/* Send Warning */}
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        disabled={
                                                                            vendor.complianceLevel !==
                                                                            'Low'
                                                                        }
                                                                        className="h-8 w-8 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer
                       hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950"
                                                                        onClick={() =>
                                                                            handleSendWarning(
                                                                                vendor,
                                                                            )
                                                                        }
                                                                        title="Send Warning Notice Email"
                                                                    >
                                                                        <Mail className="h-6 w-6" />
                                                                    </Button>

                                                                    {/* Issue Penalty */}
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        disabled={
                                                                            vendor.complianceLevel !==
                                                                            'Low'
                                                                        }
                                                                        className="h-8 w-8 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer
                       hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950"
                                                                        onClick={() =>
                                                                            handleIssuePenalty(
                                                                                vendor,
                                                                            )
                                                                        }
                                                                        title="Issue Penalty Notice"
                                                                    >
                                                                        <FileWarning className="h-6 w-6" />
                                                                    </Button>

                                                                    {/* Send Reminder */}
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        disabled={
                                                                            vendor.complianceLevel !==
                                                                            'Medium'
                                                                        }
                                                                        className="h-8 w-8 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer
                       hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950"
                                                                        onClick={() =>
                                                                            handleSendReminder(
                                                                                vendor,
                                                                            )
                                                                        }
                                                                        title="Send Compliance Reminder Email"
                                                                    >
                                                                        <Clock className="h-6 w-6" />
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

                                {/* Mobile Card View */}
                                <div className="lg:hidden p-4 space-y-4">
                                    {filteredVendors.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 opacity-60">
                                            <div className="bg-blue-100/50 dark:bg-blue-900/30 p-4 rounded-full mb-3">
                                                <Search className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                                                No records found
                                            </p>
                                            <p className="text-sm text-muted-foreground text-center">
                                                Try adjusting your search or
                                                filters.
                                            </p>
                                        </div>
                                    ) : (
                                        filteredVendors.map((vendor) => (
                                            <div
                                                key={vendor.id}
                                                className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-white dark:bg-slate-900 space-y-3"
                                            >
                                                {/* Header with Vendor Info */}
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-center gap-3 flex-1">
                                                        <Avatar className="h-10 w-10 border border-blue-200/50 dark:border-blue-500/20">
                                                            <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                                {vendor.vendorName
                                                                    .split(' ')
                                                                    .map(
                                                                        (n) =>
                                                                            n[0],
                                                                    )
                                                                    .join('')
                                                                    .toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="font-semibold text-sm text-blue-900 dark:text-blue-100 truncate">
                                                                {
                                                                    vendor.vendorName
                                                                }
                                                            </div>
                                                            <div className="flex items-center gap-1 mt-1">
                                                                <MapPin className="h-3 w-3 text-blue-400 dark:text-blue-500" />
                                                                <span className="text-xs text-blue-900 dark:text-blue-100">
                                                                    {
                                                                        vendor.stallNumber
                                                                    }
                                                                </span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    •
                                                                </span>
                                                                <Store className="h-3 w-3 text-blue-400 dark:text-blue-500" />
                                                                <span className="text-xs text-blue-900 dark:text-blue-100 truncate">
                                                                    {
                                                                        vendor.establishment
                                                                    }
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Badge
                                                        className={`text-[10px] font-bold ${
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
                                                </div>

                                                {/* Stats Grid */}
                                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                                    <div className="text-center p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                                        <div className="flex items-center justify-center gap-1">
                                                            {vendor.violationCount >
                                                            0 ? (
                                                                <>
                                                                    <AlertTriangle className="h-3 w-3 text-red-500" />
                                                                    <span className="text-sm font-medium text-red-600">
                                                                        {
                                                                            vendor.violationCount
                                                                        }
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CheckCircle className="h-3 w-3 text-emerald-500" />
                                                                    <span className="text-sm font-medium text-emerald-600">
                                                                        {
                                                                            vendor.violationCount
                                                                        }
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground mt-1">
                                                            Violations
                                                        </div>
                                                    </div>
                                                    <div className="text-center p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                                        <div className="flex items-center justify-center gap-1">
                                                            <TrendingUp className="h-3 w-3 text-slate-400" />
                                                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                                {
                                                                    vendor.complianceScore
                                                                }
                                                            </span>
                                                        </div>
                                                        <div className="text-xs text-muted-foreground mt-1">
                                                            Score
                                                        </div>
                                                    </div>
                                                    <div className="text-center p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                                        <span
                                                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                                                vendor.paymentStatus ===
                                                                'Paid'
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : vendor.paymentStatus ===
                                                                        'Pending'
                                                                      ? 'bg-yellow-100 text-yellow-800'
                                                                      : 'bg-red-100 text-red-800'
                                                            }`}
                                                        >
                                                            {
                                                                vendor.paymentStatus
                                                            }
                                                        </span>
                                                        <div className="text-xs text-muted-foreground mt-1">
                                                            Payment
                                                        </div>
                                                    </div>
                                                    <div className="text-center p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                            {
                                                                vendor.utilizationRate
                                                            }
                                                            %
                                                        </span>
                                                        <div className="text-xs text-muted-foreground mt-1">
                                                            Utilization
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                                                    <div className="text-xs text-muted-foreground">
                                                        ID: #{vendor.id}
                                                    </div>
                                                    <div className="flex gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                            onClick={() =>
                                                                handleViewDetails(
                                                                    vendor,
                                                                )
                                                            }
                                                            title="View Vendor Details"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            disabled={
                                                                vendor.complianceLevel !==
                                                                'Low'
                                                            }
                                                            className="h-8 w-8 disabled:opacity-40 disabled:cursor-not-allowed hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950"
                                                            onClick={() =>
                                                                handleSendWarning(
                                                                    vendor,
                                                                )
                                                            }
                                                            title="Send Warning Notice Email"
                                                        >
                                                            <Mail className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            disabled={
                                                                vendor.complianceLevel !==
                                                                'Low'
                                                            }
                                                            className="h-8 w-8 disabled:opacity-40 disabled:cursor-not-allowed hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950"
                                                            onClick={() =>
                                                                handleIssuePenalty(
                                                                    vendor,
                                                                )
                                                            }
                                                            title="Issue Penalty Notice"
                                                        >
                                                            <FileWarning className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            disabled={
                                                                vendor.complianceLevel !==
                                                                'Medium'
                                                            }
                                                            className="h-8 w-8 disabled:opacity-40 disabled:cursor-not-allowed hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950"
                                                            onClick={() =>
                                                                handleSendReminder(
                                                                    vendor,
                                                                )
                                                            }
                                                            title="Send Compliance Reminder Email"
                                                        >
                                                            <Clock className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Vendor Details Dialog */}
                <Dialog
                    open={!!selectedVendor}
                    onOpenChange={(open) => !open && setSelectedVendor(null)}
                >
                    <DialogContent className="!w-[50vw] !max-w-[1200px] !h-[88vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                        <DialogHeader className="px-4 py-2.5 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="h-8 w-8 bg-blue-500 rounded-md flex items-center justify-center shadow-sm">
                                    <FileWarning
                                        size={14}
                                        className="text-white"
                                    />
                                </div>
                                <div>
                                    <DialogTitle className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                                        Vendor Compliance Details
                                    </DialogTitle>
                                    <div className="flex items-center gap-2.5 text-[10px] text-slate-500 mt-0.5">
                                        <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                            #{selectedVendor?.id}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <AlertTriangle size={10} />{' '}
                                            {selectedVendor?.complianceLevel}{' '}
                                            Compliance
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                                <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-full px-2.5 py-1">
                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                </div>
                                <span className="font-medium">
                                    Compliance Overview
                                </span>
                            </div>
                        </DialogHeader>

                        <div className="flex-1 overflow-hidden bg-slate-50/40 dark:bg-transparent p-3">
                            <div className="h-full flex flex-col overflow-y-auto">
                                {/* Compliance Details Grid */}
                                <div className="grid grid-cols-3 gap-2 text-[11px]">
                                    {/* Vendor Name */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                        <User className="w-4 h-4 text-blue-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Vendor Name
                                            </p>
                                            <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                                {selectedVendor?.vendorName}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Stall */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                        <MapPin className="w-4 h-4 text-blue-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Stall Number
                                            </p>
                                            <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                                {selectedVendor?.stallNumber}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Payment Status */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                        <DollarSign className="w-4 h-4 text-blue-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Payment Status
                                            </p>
                                            <span
                                                className={`inline-flex px-2 py-1 mt-1 text-[9px] font-medium rounded-full ${getPaymentStatusColor(
                                                    selectedVendor?.paymentStatus ||
                                                        '',
                                                )}`}
                                            >
                                                {selectedVendor?.paymentStatus}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Violations */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50">
                                        <AlertTriangle className="w-4 h-4 text-red-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Violations
                                            </p>
                                            <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                                {selectedVendor?.violationCount}{' '}
                                                violations
                                            </p>
                                        </div>
                                    </div>

                                    {/* Stall Utilization */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                        <TrendingUp className="w-4 h-4 text-blue-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Stall Utilization
                                            </p>
                                            <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                                {
                                                    selectedVendor?.utilizationRate
                                                }
                                                %
                                            </p>
                                        </div>
                                    </div>

                                    {/* Compliance Score */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50">
                                        <CheckCircle className="w-4 h-4 text-green-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Compliance Score
                                            </p>
                                            <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                                {
                                                    selectedVendor?.complianceScore
                                                }
                                                /100
                                            </p>
                                        </div>
                                    </div>

                                    {/* Contact */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                        <Phone className="w-4 h-4 text-blue-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Contact Number
                                            </p>
                                            <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                                {selectedVendor?.contact}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                        <Mail className="w-4 h-4 text-blue-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Email Address
                                            </p>
                                            <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                                {selectedVendor?.email}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Compliance Level */}
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50">
                                        <FileWarning className="w-4 h-4 text-purple-600 mt-1" />
                                        <div>
                                            <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                                Compliance Level
                                            </p>
                                            <span
                                                className={`inline-flex px-2 py-1 mt-1 text-[9px] font-medium rounded-full border ${getComplianceBadgeColor(
                                                    selectedVendor?.complianceLevel ||
                                                        '',
                                                )}`}
                                            >
                                                {
                                                    selectedVendor?.complianceLevel
                                                }
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Status Summary - Full Width */}
                                <div className="mt-4 flex items-start gap-3 p-3 rounded-lg bg-red-50 border border-red-100">
                                    <DollarSign className="w-5 h-5 text-red-600 mt-1" />
                                    <div className="flex-1">
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide mb-2">
                                            Payment Status Summary (All Vendors)
                                        </p>
                                        <div className="grid grid-cols-2 gap-3 text-[10px]">
                                            <div className="text-center p-2 bg-white rounded-lg">
                                                <p className="font-bold text-green-700 text-lg">
                                                    {
                                                        mockVendors.filter(
                                                            (v) =>
                                                                v.paymentStatus ===
                                                                'Paid',
                                                        ).length
                                                    }
                                                </p>
                                                <p className="text-gray-600">
                                                    Paid
                                                </p>
                                            </div>
                                            <div className="text-center p-2 bg-white rounded-lg">
                                                <p className="font-bold text-red-700 text-lg">
                                                    {
                                                        mockVendors.filter(
                                                            (v) =>
                                                                v.paymentStatus ===
                                                                'Overdue',
                                                        ).length
                                                    }
                                                </p>
                                                <p className="text-gray-600">
                                                    Overdue
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Recommended Actions - For Low Compliance */}
                                {selectedVendor?.complianceLevel === 'Low' && (
                                    <div className="mt-4 p-3 rounded-lg bg-orange-50 border border-orange-100">
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide mb-2">
                                            Recommended Actions
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                                            <div className="flex items-center gap-2 p-2 bg-white rounded-lg">
                                                <Mail className="w-3 h-3 text-orange-600" />
                                                <span>Send Warning Notice</span>
                                            </div>
                                            <div className="flex items-center gap-2 p-2 bg-white rounded-lg">
                                                <FileWarning className="w-3 h-3 text-purple-600" />
                                                <span>Issue Penalty</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="px-4 py-2.5 bg-gradient-to-r from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 border-t border-slate-200 dark:border-slate-700 flex-shrink-0 flex justify-end">
                            <Button
                                onClick={() => setSelectedVendor(null)}
                                className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] px-3 py-1.5"
                            >
                                Close
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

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
