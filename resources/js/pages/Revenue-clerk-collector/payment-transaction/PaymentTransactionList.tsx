import {
    ChevronLeft,
    ChevronRight,
    DollarSign,
    Droplets,
    Edit,
    Eye,
    Home,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    paymentType: 'rental' | 'water_billing';
    amount: number;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    paymentDate: string;
    description?: string;
    rentalPeriod?: {
        stallNumber: string;
        startDate: string;
        endDate: string;
    };
    waterBillingDetails?: {
        billingPeriod: string;
        consumption: string;
    };
    createdAt: string;
}

interface PaymentTransactionListProps {
    payments: Payment[];
    onView?: (payment: Payment) => void;
    onEdit?: (payment: Payment) => void;
    onDelete?: (payment: Payment) => void;
    onAddNew?: () => void;
}

export default function PaymentTransactionList({
    payments,
    onView,
    onEdit,
    onDelete,
    onAddNew,
}: PaymentTransactionListProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [filterType, setFilterType] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const filteredPayments = useMemo(() => {
        return payments.filter((payment) => {
            const matchesSearch =
                payment.referenceNumber
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                payment.vendorName
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                payment.vendorId
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());

            const matchesStatus =
                filterStatus === 'all' || payment.status === filterStatus;
            const matchesType =
                filterType === 'all' || payment.paymentType === filterType;

            return matchesSearch && matchesStatus && matchesType;
        });
    }, [payments, searchTerm, filterStatus, filterType]);

    const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
    const paginatedPayments = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredPayments.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredPayments, currentPage, itemsPerPage]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
            case 'failed':
                return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
            case 'refunded':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
        }
    };

    const getPaymentMethodIcon = (method: string) => {
        switch (method) {
            case 'cash':
                return '💵';
            case 'gcash':
                return '📱';
            case 'bank_transfer':
                return '🏦';
            case 'check':
                return '📝';
            default:
                return '💳';
        }
    };

    const getPaymentTypeIcon = (type: string) => {
        return type === 'rental' ? (
            <Home className="w-4 h-4" />
        ) : (
            <Droplets className="w-4 h-4" />
        );
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <div className="w-full space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                        Payment Transactions
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Manage and track all payment transactions
                    </p>
                </div>
                <button
                    onClick={onAddNew}
                    className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Add Payment</span>
                    <span className="sm:hidden">Add</span>
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white dark:bg-[#161B26] p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                                Total
                            </p>
                            <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                                {payments.length}
                            </p>
                        </div>
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                            <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-[#161B26] p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                                Completed
                            </p>
                            <p className="text-lg sm:text-xl font-bold text-green-600 dark:text-green-400">
                                {
                                    payments.filter(
                                        (p) => p.status === 'completed',
                                    ).length
                                }
                            </p>
                        </div>
                        <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                            <div className="w-4 h-4 sm:w-5 sm:h-5 bg-green-600 dark:bg-green-400 rounded-full" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-[#161B26] p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                                Pending
                            </p>
                            <p className="text-lg sm:text-xl font-bold text-yellow-600 dark:text-yellow-400">
                                {
                                    payments.filter(
                                        (p) => p.status === 'pending',
                                    ).length
                                }
                            </p>
                        </div>
                        <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                            <div className="w-4 h-4 sm:w-5 sm:h-5 bg-yellow-600 dark:bg-yellow-400 rounded-full" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-[#161B26] p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                                Total Amount
                            </p>
                            <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                                {formatCurrency(
                                    payments.reduce(
                                        (sum, p) => sum + p.amount,
                                        0,
                                    ),
                                )}
                            </p>
                        </div>
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                            <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-[#161B26] p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex flex-col lg:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by reference, vendor name, or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div className="w-full lg:w-48">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                        </select>
                    </div>

                    {/* Type Filter */}
                    <div className="w-full lg:w-48">
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all">All Types</option>
                            <option value="rental">Rental</option>
                            <option value="water_billing">Water Billing</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-[#161B26] rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-[#0F111A] border-b border-gray-200 dark:border-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Reference
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Vendor
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Type
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Amount
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Method
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedPayments.map((payment) => (
                                <tr
                                    key={payment.id}
                                    className="hover:bg-gray-50 dark:hover:bg-[#0F111A] transition-colors"
                                >
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                                        {payment.referenceNumber}
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">
                                                {payment.vendorName}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                {payment.vendorId}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <div className="flex items-center gap-2">
                                            {getPaymentTypeIcon(
                                                payment.paymentType,
                                            )}
                                            <span className="text-gray-900 dark:text-white capitalize">
                                                {payment.paymentType.replace(
                                                    '_',
                                                    ' ',
                                                )}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                                        {formatCurrency(payment.amount)}
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <div className="flex items-center gap-1">
                                            <span>
                                                {getPaymentMethodIcon(
                                                    payment.paymentMethod,
                                                )}
                                            </span>
                                            <span className="text-gray-900 dark:text-white capitalize">
                                                {payment.paymentMethod.replace(
                                                    '_',
                                                    ' ',
                                                )}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <span
                                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status)}`}
                                        >
                                            {payment.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                                        {formatDate(payment.paymentDate)}
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <div className="flex items-center gap-2">
                                            {onView && (
                                                <button
                                                    onClick={() =>
                                                        onView(payment)
                                                    }
                                                    className="p-1 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                                                    title="View"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            )}
                                            {onEdit && (
                                                <button
                                                    onClick={() =>
                                                        onEdit(payment)
                                                    }
                                                    className="p-1 text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400 transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                            )}
                                            {onDelete && (
                                                <button
                                                    onClick={() =>
                                                        onDelete(payment)
                                                    }
                                                    className="p-1 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="block sm:hidden">
                    {paginatedPayments.map((payment) => (
                        <div
                            key={payment.id}
                            className="p-4 border-b border-gray-200 dark:border-gray-700 last:border-b-0"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <div className="font-medium text-gray-900 dark:text-white">
                                        {payment.referenceNumber}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        {payment.vendorId}
                                    </div>
                                </div>
                                <span
                                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status)}`}
                                >
                                    {payment.status}
                                </span>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">
                                        Vendor:
                                    </span>
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {payment.vendorName}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">
                                        Type:
                                    </span>
                                    <div className="flex items-center gap-1">
                                        {getPaymentTypeIcon(
                                            payment.paymentType,
                                        )}
                                        <span className="text-gray-900 dark:text-white capitalize">
                                            {payment.paymentType.replace(
                                                '_',
                                                ' ',
                                            )}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">
                                        Amount:
                                    </span>
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {formatCurrency(payment.amount)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">
                                        Method:
                                    </span>
                                    <div className="flex items-center gap-1">
                                        <span>
                                            {getPaymentMethodIcon(
                                                payment.paymentMethod,
                                            )}
                                        </span>
                                        <span className="text-gray-900 dark:text-white capitalize">
                                            {payment.paymentMethod.replace(
                                                '_',
                                                ' ',
                                            )}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">
                                        Date:
                                    </span>
                                    <span className="text-gray-900 dark:text-white">
                                        {formatDate(payment.paymentDate)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                                {onView && (
                                    <button
                                        onClick={() => onView(payment)}
                                        className="p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                                        title="View"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                )}
                                {onEdit && (
                                    <button
                                        onClick={() => onEdit(payment)}
                                        className="p-2 text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400 transition-colors"
                                        title="Edit"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </button>
                                )}
                                {onDelete && (
                                    <button
                                        onClick={() => onDelete(payment)}
                                        className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {paginatedPayments.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-400 dark:text-gray-600 mb-4">
                            <DollarSign className="w-12 h-12 mx-auto" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                            No payments found
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {searchTerm ||
                            filterStatus !== 'all' ||
                            filterType !== 'all'
                                ? 'Try adjusting your filters or search terms'
                                : 'Get started by adding your first payment transaction'}
                        </p>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                        {Math.min(
                            currentPage * itemsPerPage,
                            filteredPayments.length,
                        )}{' '}
                        of {filteredPayments.length} results
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() =>
                                setCurrentPage((prev) => Math.max(1, prev - 1))
                            }
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <div className="flex items-center gap-1">
                            {Array.from(
                                { length: Math.min(5, totalPages) },
                                (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (currentPage >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = currentPage - 2 + i;
                                    }

                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() =>
                                                setCurrentPage(pageNum)
                                            }
                                            className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                                                currentPage === pageNum
                                                    ? 'bg-blue-600 text-white'
                                                    : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                },
                            )}
                        </div>
                        <button
                            onClick={() =>
                                setCurrentPage((prev) =>
                                    Math.min(totalPages, prev + 1),
                                )
                            }
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
