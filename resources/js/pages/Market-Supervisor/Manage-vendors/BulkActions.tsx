import { Button } from '@/components/ui/button';
import { useBulkApproval } from '../../../hooks/SupervisorHooks/useBulkApproval';
import { useBulkDelete } from '../../../hooks/SupervisorHooks/useBulkDelete';
import type { vendor } from './type';

interface VendorBulkActionsProps {
    selectedRows: vendor[];
    onClearSelection: () => void;
    handleToggleApproval: (vendor: vendor, checked: boolean) => void;
}

export function VendorBulkActions({
    selectedRows,
    onClearSelection,
    handleToggleApproval,
}: VendorBulkActionsProps) {
    const { handleBulkApprove } = useBulkApproval({
        onToggleApproval: handleToggleApproval,
    });

    const { handleBulkDelete } = useBulkDelete();

    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() =>
                    handleBulkApprove(selectedRows, onClearSelection)
                }
                className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
            >
                Approve Selected
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkDelete(selectedRows, onClearSelection)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
                Delete Selected
            </Button>
        </div>
    );
}
