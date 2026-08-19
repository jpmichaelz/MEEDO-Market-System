import { Head, Link, usePage } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

interface PageProps {
    id: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
    {
        title: 'Payment Transactions',
        href: '/rcc/payment-transaction',
    },
    {
        title: 'Payment Details',
        href: '#',
    },
];

function PaymentTransactionShow() {
    const { id } = usePage().props as unknown as PageProps;

    // Mock payment data - in real app, this would come from API
    const payment = {
        id: parseInt(id),
        referenceNumber: 'PAY-2024-001',
        vendorId: 'V023',
        vendorName: 'John Smith',
        paymentType: 'rental',
        amount: 5000,
        paymentMethod: 'cash',
        status: 'completed',
        paymentDate: '2024-06-15',
        description: 'Monthly rental payment',
        rentalPeriod: {
            stallNumber: 'B-15',
            startDate: '2024-06-01',
            endDate: '2024-06-30',
        },
        createdAt: '2024-06-15T10:30:00Z',
    };

    return (
        <>
            <Head title={`Payment ${payment.referenceNumber}`} />
            <div className="bg-slate-100 dark:bg-gray-900 p-4 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-4">
                    <div className="mb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Payment Details
                                </h1>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                    Reference: {payment.referenceNumber}
                                </p>
                            </div>
                            <Link
                                href="/rcc/payment-transaction"
                                className="inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                            >
                                Back to List
                            </Link>
                        </div>
                    </div>

                    <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                        <div className="p-6 border-b border-slate-200/50 dark:border-gray-700/50 transition-colors duration-300">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        {payment.referenceNumber}
                                    </h2>
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            payment.status === 'completed'
                                                ? 'bg-green-100 text-green-800'
                                                : payment.status === 'pending'
                                                  ? 'bg-yellow-100 text-yellow-800'
                                                  : 'bg-red-100 text-red-800'
                                        }`}
                                    >
                                        {payment.status
                                            .charAt(0)
                                            .toUpperCase() +
                                            payment.status.slice(1)}
                                    </span>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                        ₱{payment.amount.toLocaleString()}
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {payment.paymentMethod
                                            .charAt(0)
                                            .toUpperCase() +
                                            payment.paymentMethod.slice(1)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                        Vendor Information
                                    </h3>
                                    <div className="space-y-2">
                                        <div>
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Vendor ID:
                                            </span>
                                            <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                {payment.vendorId}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Vendor Name:
                                            </span>
                                            <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                {payment.vendorName}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                        Payment Details
                                    </h3>
                                    <div className="space-y-2">
                                        <div>
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Payment Type:
                                            </span>
                                            <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                Rental Payment
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Payment Date:
                                            </span>
                                            <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                {payment.paymentDate}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {payment.rentalPeriod && (
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                            Rental Period
                                        </h3>
                                        <div className="space-y-2">
                                            <div>
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    Stall Number:
                                                </span>
                                                <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                    {
                                                        payment.rentalPeriod
                                                            .stallNumber
                                                    }
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    Period:
                                                </span>
                                                <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                    {
                                                        payment.rentalPeriod
                                                            .startDate
                                                    }{' '}
                                                    to{' '}
                                                    {
                                                        payment.rentalPeriod
                                                            .endDate
                                                    }
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                        Additional Information
                                    </h3>
                                    <div className="space-y-2">
                                        <div>
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Description:
                                            </span>
                                            <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                {payment.description}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Created:
                                            </span>
                                            <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                {new Date(
                                                    payment.createdAt,
                                                ).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

PaymentTransactionShow.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default PaymentTransactionShow;
