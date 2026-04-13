import { Button } from '@/components/ui/button';
import { useBulkApproval } from '../../../hooks/SupervisorHooks/useBulkApproval';
import { useBulkDelete } from '../../../hooks/SupervisorHooks/useBulkDelete';
import type { vendor } from './type';

interface VendorBulkActionsProps {
    selectedRows: vendor[];
    onClearSelection: () => void;
    handleToggleApproval: (vendor: vendor, checked: boolean) => void;
    onUpdateVendors?: () => void;
}

export function VendorBulkActions({
    selectedRows,
    onClearSelection,
    handleToggleApproval,
    onUpdateVendors,
}: VendorBulkActionsProps) {
    const { handleBulkApprove } = useBulkApproval({
        onToggleApproval: handleToggleApproval,
    });

    const { handleBulkDelete } = useBulkDelete({
        onUpdateVendors,
    });

    return (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2">
            <Button
                variant="default"
                size="sm"
                onClick={() =>
                    handleBulkApprove(selectedRows, onClearSelection)
                }
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-0 shadow-sm hover:shadow-md transition-all duration-200 font-medium"
            >
                <svg
                    className="w-4 h-4 mr-1.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                    />
                </svg>
                Approve Selected
            </Button>
            <Button
                variant="default"
                size="sm"
                onClick={() => handleBulkDelete(selectedRows, onClearSelection)}
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0 shadow-sm hover:shadow-md transition-all duration-200 font-medium"
            >
                <svg
                    className="w-4 h-4 mr-1.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                </svg>
                Delete Selected
            </Button>
        </div>
    );
}
