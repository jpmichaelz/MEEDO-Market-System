import { Head, Link } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import PaymentTransactionModal from './PaymentTransactionModal';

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
        title: 'Create Payment',
        href: '/rcc/payment-transaction/create',
    },
];

export default function PaymentTransactionCreate() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Process Payment" />
            <div className="min-h-screen bg-slate-100 dark:bg-gray-900 p-4 transition-colors duration-300">
                <div className="mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Process New Payment
                            </h1>
                            <p className="text-gray-600 text-sm mt-1">
                                Record a new payment transaction
                            </p>
                        </div>
                        <Link
                            href="/rcc/payment-transaction"
                            className="inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                        >
                            Back to Transactions
                        </Link>
                    </div>
                </div>

                <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-sm p-6 border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                    <PaymentTransactionModal
                        isOpen={true}
                        onClose={() =>
                            (window.location.href = '/rcc/payment-transaction')
                        }
                        onSubmit={(payment) => {
                            console.log('Payment submitted:', payment);
                            window.location.href = '/rcc/payment-transaction';
                        }}
                    />
                </div>
            </div>
        </AppSidebarLayout>
    );
}
