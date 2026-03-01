import { Head, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { vendor } from './type';
import VendorFilter from './VendorFilter';
import VendorTableList from './VendorTableList';

const breadcrumbs = [
    { title: 'Manage Vendors', href: '/market-supervisor/manage-vendors' },
];

export default function ManageVendors() {
    const page = usePage<{ initialVendors?: { data: vendor[] } }>();
    const initialVendors = useMemo(
        () => page.props.initialVendors?.data || [],
        [page.props.initialVendors],
    );

    const [filters, setFilters] = useState({
        search: '',
        role: '',
        supervisor_id: '',
        sort: '',
    });
    const [loading, setLoading] = useState(false);
    const [vendors, setVendors] = useState(initialVendors);

    const fetchFilteredVendors = useCallback(async () => {
        const hasFilters = Object.values(filters).some(Boolean);
        if (!hasFilters) {
            setVendors(initialVendors);
            return;
        }

        setLoading(true);
        try {
            const params = new URLSearchParams(
                Object.entries(filters).filter(([, v]) => !!v) as [
                    string,
                    string,
                ][],
            ).toString();

            const response = await fetch(
                `/market-supervisor/manage-vendors?${params}`,
                {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                },
            );

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            setVendors(data.data);
        } catch (err) {
            console.error('Failed to load vendors:', err);
            setVendors([]);
        } finally {
            setLoading(false);
        }
    }, [filters, initialVendors]);

    useEffect(() => {
        fetchFilteredVendors();
    }, [filters, fetchFilteredVendors]);

    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Vendors" />

            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-4 md:p-8 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Tinted Glassmorphism */}
                        <div className="relative border-b border-blue-500/10 dark:border-blue-500/20 bg-blue-50/40 dark:bg-blue-900/10 px-6 py-4 backdrop-blur-xl transition-colors duration-300">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />

                            <div className="relative flex items-center justify-between gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                                            Vendor Management
                                        </h1>
                                        <span className="rounded-md bg-blue-600/10 dark:bg-blue-500/20 border border-blue-600/20 dark:border-blue-500/30 px-2 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400 transition-colors duration-300">
                                            {vendors.length} Total
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors duration-300">
                                        Manage vendor accounts and permissions
                                        securely.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <VendorFilter
                            filters={filters}
                            users={vendors}
                            onFilterChange={updateFilter}
                        />

                        {/* Vendors Table */}
                        <VendorTableList
                            vendors={vendors}
                            loading={loading}
                            handleToggleApproval={(vendor, checked) => {
                                setVendors((prev) =>
                                    prev.map((v) =>
                                        v.user_id === vendor.user_id
                                            ? {
                                                  ...v,
                                                  vendor: {
                                                      ...v.vendor!,
                                                      approval_status: checked
                                                          ? 'approved'
                                                          : 'pending',
                                                  },
                                              }
                                            : v,
                                    ),
                                );
                            }}
                            handleEditVendor={(vendor) => {
                                // TODO: Implement edit functionality
                                console.log('Edit vendor:', vendor);
                            }}
                            handleDeleteVendor={(vendor) => {
                                // TODO: Implement delete functionality
                                console.log('Delete vendor:', vendor);
                            }}
                            handleViewVendor={(vendor) => {
                                // TODO: Implement view functionality
                                console.log('View vendor:', vendor);
                            }}
                        />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
