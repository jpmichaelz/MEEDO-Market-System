import { Head, Link, usePage } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import PaymentTransactionModal from './PaymentTransactionModal';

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
        title: 'Edit Payment',
        href: '#',
    },
];

export default function PaymentTransactionEdit() {
    const { id } = usePage().props as unknown as PageProps;

    // Mock payment data - in real app, this would come from API
    const payment = {
        id: parseInt(id),
        referenceNumber: 'PAY-2024-001',
        vendorId: 'V023',
        vendorName: 'John Smith',
        paymentType: 'rental' as const,
        amount: '5000',
        paymentMethod: 'cash' as const,
        status: 'completed',
        paymentDate: '2024-06-15',
        description: 'Monthly rental payment',
        rentalDetails: {
            stallNumber: 'B-15',
            startDate: '2024-06-01',
            endDate: '2024-06-30',
        },
        createdAt: '2024-06-15T10:30:00Z',
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Payment ${payment.referenceNumber}`} />
            <div className="min-h-screen bg-slate-100 dark:bg-gray-900 p-4 transition-colors duration-300">
                <div className="mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Edit Payment
                            </h1>
                            <p className="text-gray-600 text-sm mt-1">
                                Reference: {payment.referenceNumber}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Link
                                href={`/rcc/payment-transaction/${id}`}
                                className="inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                            >
                                View Payment
                            </Link>
                            <Link
                                href="/rcc/payment-transaction"
                                className="inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                            >
                                Back to List
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-sm p-6 border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                    <PaymentTransactionModal
                        isOpen={true}
                        onClose={() =>
                            (window.location.href = '/rcc/payment-transaction')
                        }
                        onSubmit={(updatedPayment) => {
                            console.log('Payment updated:', updatedPayment);
                            window.location.href = `/rcc/payment-transaction/${id}`;
                        }}
                        initialData={payment}
                        isEdit={true}
                    />
                </div>
            </div>
        </AppSidebarLayout>
    );
}
