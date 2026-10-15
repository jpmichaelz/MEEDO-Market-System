import { Head, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    Download,
    FileSpreadsheet,
    FileUp,
    MoreHorizontal,
    UserPlus,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LoadingStateOverlay } from '@/components/ui/loading';
import { useToggleApproval } from '@/hooks/SupervisorHooks/useToggleApproval';
import { useViewVendor } from '@/hooks/SupervisorHooks/useViewVendor';
import { useNotifications } from '@/hooks/use-notifications';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import marketSupervisorRoutes from '@/routes/market-supervisor';

import { ArchiveVendorDialog } from './Dialogs/ArchiveVendorDialog';
import ImportResultDialog, {
    type ImportResultData,
} from './Dialogs/ImportResultDialog';
import { RegisterWalkInVendorModal } from './Dialogs/RegisterWalkInVendorModal';
import ImportWalkIn from './ImportWalkIn';
import type { vendor } from './type';
import VendorFilter from './VendorFilter';
import { VendorSummaryCards } from './VendorSummaryCards';
import VendorTableList from './VendorTableList';
import { ViewVendorModal } from './View';

const breadcrumbs = [
    {
        title: 'Manage Vendors',
        href: marketSupervisorRoutes.manageVendors.index().url,
    },
];

type ManageVendorsPageProps = {
    initialVendors?: { data: vendor[] };
    flash?: {
        success?: string;
        error?: string;
        importResult?: ImportResultData;
    };
};

function ManageVendors() {
    const page = usePage<ManageVendorsPageProps>();
    const initialVendors = useMemo(
        () => page.props.initialVendors?.data || [],
        [page.props.initialVendors],
    );

    // Extract query parameters for initial state
    const urlParams = new URLSearchParams(page.url.split('?')[1] || '');
    const initialSearch = urlParams.get('search') || '';
    const viewVendorId = urlParams.get('viewVendorId');

    const [filters, setFilters] = useState<{
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        approvalStatus: string;
    }>({
        search: initialSearch,
        alphabeticalSort: '',
        dateSort: '',
        approvalStatus: '',
    });
    const [allVendors, setAllVendors] = useState(initialVendors);
    const [vendors, setVendors] = useState(initialVendors);
    const loading = false; // Client-side filtering is instant
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
    const [isResultDialogOpen, setIsResultDialogOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [importResult, setImportResult] = useState<ImportResultData | null>(
        null,
    );
    const [viewingVendor, setViewingVendor] = useState<vendor | null>(null);
    const [vendorToArchive, setVendorToArchive] = useState<vendor | null>(null);
    const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);

    // Function to refresh vendors data from server
    const refreshVendors = useCallback(async () => {
        try {
            const { data } = await axios.get<{ vendors: vendor[] }>(
                route('market-supervisor.manage-vendors.index'),
                {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    withCredentials: true,
                },
            );
            setAllVendors(data.vendors ?? []);
            setVendors(data.vendors ?? []);
        } catch (error) {
            console.error('Failed to refresh vendors:', error);
            toast.error('Failed to refresh vendor list');
        }
    }, []);

    // Initialize all hooks first to maintain consistent order
    const { notifyVendorApproved, notifyVendorRejected } = useNotifications();
    const handleDeleteVendor = useCallback(
        (vendor: vendor, event?: React.MouseEvent) => {
            if (event) {
                event.preventDefault();
                event.stopPropagation();
            }
            setVendorToArchive(vendor);
            setIsArchiveDialogOpen(true);
        },
        [],
    );
    const { handleToggleApproval: toggleApproval } = useToggleApproval();
    const {
        handleViewVendor: handleViewVendorHook,
        handleCloseViewModal: handleCloseViewModalHook,
    } = useViewVendor();

    // Auto-open vendor modal when navigating from stall map with viewVendorId
    useEffect(() => {
        if (viewVendorId) {
            const fetchVendor = async () => {
                try {
                    const showUrl = route(
                        'market-supervisor.manage-vendors.show',
                        { id: viewVendorId },
                    );
                    const response = await fetch(showUrl, {
                        headers: { Accept: 'application/json' },
                    });
                    if (!response.ok)
                        throw new Error(`HTTP ${response.status}`);
                    const vendorData = await response.json();
                    setViewingVendor(vendorData);
                    setIsViewModalOpen(true);
                } catch (error) {
                    console.error('Failed to auto-open vendor modal:', error);
                }
            };
            fetchVendor();
        }
    }, [viewVendorId]);

    // Update allVendors when initialVendors changes
    useEffect(() => {
        setAllVendors(initialVendors);
    }, [initialVendors]);

    const handleImportValidated = useCallback((result: ImportResultData) => {
        setImportResult(result);
        setIsImportModalOpen(false);
        setIsResultDialogOpen(true);
    }, []);

    // Fallback: open result dialog when validation flash arrives via Inertia
    useEffect(() => {
        const result = page.props.flash?.importResult;
        if (result) {
            handleImportValidated(result);
        }
    }, [page.props.flash?.importResult, handleImportValidated]);

    // Apply all filters (search, sort, status)
    const applyAllFilters = useCallback(() => {
        let filtered = [...allVendors];

        // Apply search filter
        if (filters.search.trim()) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter((vendor) => {
                const fullName = vendor.vendor
                    ? `${vendor.vendor.first_name || ''} ${vendor.vendor.last_name || ''}`
                          .toLowerCase()
                          .trim()
                    : ''.toLowerCase().trim();
                const email = vendor.email?.toLowerCase() || '';
                const stallName =
                    vendor.vendor?.stall_name?.toLowerCase() || '';

                return (
                    fullName.includes(searchTerm) ||
                    email.includes(searchTerm) ||
                    stallName.includes(searchTerm)
                );
            });
        }

        // Apply status filter
        if (filters.approvalStatus) {
            filtered = filtered.filter(
                (vendor) =>
                    vendor.vendor?.approval_status === filters.approvalStatus,
            );
        }

        // Apply alphabetical sort
        if (filters.alphabeticalSort) {
            filtered.sort((a, b) => {
                const nameA = a.vendor
                    ? `${a.vendor.first_name || ''} ${a.vendor.last_name || ''}`
                          .toLowerCase()
                          .trim()
                    : ''.toLowerCase().trim();
                const nameB = b.vendor
                    ? `${b.vendor.first_name || ''} ${b.vendor.last_name || ''}`
                          .toLowerCase()
                          .trim()
                    : ''.toLowerCase().trim();

                if (filters.alphabeticalSort === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
        }

        // Apply date sort
        if (filters.dateSort) {
            filtered.sort((a, b) => {
                const dateA = new Date(a.created_at);
                const dateB = new Date(b.created_at);

                if (filters.dateSort === 'asc') {
                    return dateA.getTime() - dateB.getTime(); // Oldest first
                } else {
                    return dateB.getTime() - dateA.getTime(); // Newest first
                }
            });
        }

        setVendors(filtered);
    }, [allVendors, filters]);

    // Apply filters when any filter changes
    useEffect(() => {
        applyAllFilters();
    }, [applyAllFilters]);

    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const resetFilters = () => {
        setFilters({
            search: '',
            alphabeticalSort: '',
            dateSort: '',
            approvalStatus: '',
        });
    };

    const handleViewVendor = (vendor: vendor) => {
        handleViewVendorHook(
            vendor,
            setViewingVendor,
            setIsViewModalOpen,
            true,
        );
    };

    const handleCloseViewModal = (open: boolean) => {
        setIsViewModalOpen(handleCloseViewModalHook(open, setViewingVendor));
    };

    const handleToggleApproval = (
        vendor: vendor,
        checked: boolean,
        onSuccess?: () => void,
        onError?: (err?: string) => void,
    ) => {
        toggleApproval(
            vendor,
            checked,
            setAllVendors,
            setViewingVendor,
            viewingVendor,
            notifyVendorApproved,
            notifyVendorRejected,
            onSuccess,
            onError,
        );
    };

    const handleExport = async (format: 'xlsx' | 'csv') => {
        setIsExporting(true);
        try {
            const response = await axios.get(
                route('market-supervisor.walk-in.export', { format }),
                {
                    responseType: 'blob',
                },
            );

            // Create a temporary link to download the file
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const fileName = `market_state_${new Date().toISOString().slice(0, 10)}.${format}`;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success('Exported successfully!');
        } catch (error) {
            console.error('Export failed:', error);
            toast.error('Failed to export file');
        } finally {
            setIsExporting(false);
        }
    };

    const handleDownloadTemplate = async (format: 'xlsx' | 'csv') => {
        setIsExporting(true);
        try {
            const response = await axios.get(
                route('market-supervisor.walk-in.template', { format }),
                {
                    responseType: 'blob',
                },
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const fileName = `walk_in_vendor_template_${new Date().toISOString().slice(0, 10)}.${format}`;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success(
                `Sample template (${format.toUpperCase()}) downloaded!`,
            );
        } catch (error) {
            console.error('Template download failed:', error);
            toast.error('Failed to download template');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <>
            <Head title="Manage Vendors" />

            <LoadingStateOverlay
                isLoading={isExporting}
                message="Exporting market state..."
            >
                <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1.5 sm:p-2.5 md:p-3 pb-12 sm:pb-16 md:pb-20 transition-colors duration-300">
                    <div className="mx-auto max-w-[1600px] space-y-2.5 sm:space-y-3 pb-6 sm:pb-8">
                        {/* Top unified container – Header and KPI Cards */}
                        <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-[#161B26] shadow-md sm:shadow-lg dark:shadow-2xl overflow-hidden transition-all duration-300">
                            {/* Header section - Refined neutral surface with blue accent elements */}
                            <div className="relative border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-3 sm:px-3.5 py-2 sm:py-2.5 transition-colors duration-300">
                                <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    {/* Title + Subtext */}
                                    <div className="flex flex-col">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 transition-colors duration-300">
                                                Vendor Management
                                            </h1>

                                            <span className="rounded-md border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300 transition-colors duration-300">
                                                {vendors.length}{' '}
                                                {vendors.length === 1
                                                    ? 'Vendor'
                                                    : 'Vendors'}{' '}
                                                Shown
                                            </span>
                                        </div>

                                        <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400 transition-colors duration-300">
                                            Quickly review, approve, and manage
                                             market vendor registrations.
                                        </p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-1.5 sm:gap-2">
                                        <Button
                                            onClick={() =>
                                                setIsRegisterModalOpen(true)
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 sm:px-3 py-1 text-xs font-medium text-white shadow-2xs transition-all duration-200 hover:bg-blue-700 h-7.5 sm:h-8"
                                        >
                                            <UserPlus className="h-3.5 w-3.5" />
                                            <span>Register Walk-in</span>
                                        </Button>
                                        <Button
                                            onClick={() =>
                                                setIsImportModalOpen(true)
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 sm:px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs transition-all duration-200 hover:bg-slate-100 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 h-7.5 sm:h-8"
                                        >
                                            <FileUp className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                            <span>Import Walk-in List</span>
                                        </Button>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label="More vendor management options"
                                                    className="h-7.5 w-7.5 sm:h-8 sm:w-8 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 shadow-2xs transition-all duration-200 hover:bg-slate-100 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                                >
                                                    <MoreHorizontal className="h-3.5 w-3.5" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                                align="end"
                                                className="w-56"
                                            >
                                                <DropdownMenuLabel className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                    Import Template
                                                </DropdownMenuLabel>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleDownloadTemplate(
                                                            'xlsx',
                                                        )
                                                    }
                                                >
                                                    <FileSpreadsheet className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
                                                    Sample Template (.xlsx)
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleDownloadTemplate(
                                                            'csv',
                                                        )
                                                    }
                                                >
                                                    <FileSpreadsheet className="h-4 w-4 mr-2 text-slate-500" />
                                                    Sample Template (.csv)
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuLabel className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                    Market Data Export
                                                </DropdownMenuLabel>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleExport('xlsx')
                                                    }
                                                >
                                                    <Download className="h-4 w-4 mr-2" />
                                                    Export All Stalls (.xlsx)
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleExport('csv')
                                                    }
                                                >
                                                    <Download className="h-4 w-4 mr-2" />
                                                    Export All Stalls (.csv)
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            </div>

                            {/* Dynamic KPI Summary Action Cards */}
                            <div className="bg-slate-50 dark:bg-[#161B26]">
                                <VendorSummaryCards
                                    vendors={allVendors}
                                    activeStatusFilter={filters.approvalStatus}
                                    onSelectStatusFilter={(status) =>
                                        updateFilter('approvalStatus', status)
                                    }
                                />
                            </div>
                        </div>

                        {/* Separate Vendors Table Container with Filter */}
                        <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-[#161B26] shadow-md sm:shadow-lg dark:shadow-2xl overflow-hidden transition-all duration-300 mb-6 sm:mb-8">
                            {/* Filter Bar */}
                            <VendorFilter
                                filters={filters}
                                onFilterChange={updateFilter}
                                onResetFilters={resetFilters}
                                vendors={vendors}
                            />

                            <div className="p-2 sm:p-2.5 md:p-3 pb-3 sm:pb-4 md:pb-5">
                                <VendorTableList
                                    vendors={vendors}
                                    loading={loading}
                                    handleViewVendor={handleViewVendor}
                                    handleDeleteVendor={handleDeleteVendor}
                                    handleToggleApproval={handleToggleApproval}
                                    onUpdateVendors={refreshVendors}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </LoadingStateOverlay>

            <ViewVendorModal
                open={isViewModalOpen}
                onOpenChange={handleCloseViewModal}
                vendor={viewingVendor}
            />

            <ImportWalkIn
                open={isImportModalOpen}
                onOpenChange={setIsImportModalOpen}
                onValidated={handleImportValidated}
            />

            <ImportResultDialog
                key={
                    importResult
                        ? `import-${importResult.total_processed}-${importResult.successful_count}`
                        : 'import-closed'
                }
                open={isResultDialogOpen}
                onOpenChange={setIsResultDialogOpen}
                result={importResult}
                onConfirmSuccess={() => {
                    refreshVendors();
                    setImportResult(null);
                }}
            />

            <ArchiveVendorDialog
                open={isArchiveDialogOpen}
                onOpenChange={setIsArchiveDialogOpen}
                vendor={vendorToArchive}
                onSuccess={refreshVendors}
            />

            <RegisterWalkInVendorModal
                open={isRegisterModalOpen}
                onOpenChange={setIsRegisterModalOpen}
                onSuccess={refreshVendors}
            />
        </>
    );
}

ManageVendors.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default ManageVendors;
