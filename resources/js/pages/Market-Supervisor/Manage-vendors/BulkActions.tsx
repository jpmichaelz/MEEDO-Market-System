import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Trash2, X, AlertCircle } from 'lucide-react';
import React from 'react';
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

    const unapprovedCount = React.useMemo(() => {
        return selectedRows.filter(
            (v) => v.vendor?.approval_status !== 'approved',
        ).length;
    }, [selectedRows]);

    return (
        <div className="flex items-center gap-1.5">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
                <Button
                    variant="default"
                    size="sm"
                    onClick={() =>
                        handleBulkApprove(selectedRows, onClearSelection)
                    }
                    className="h-7 px-2.5 text-xs font-semibold rounded-md bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-all duration-200 flex items-center gap-1.5 cursor-pointer border border-emerald-500/30"
                >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve</span>
                    {unapprovedCount > 0 && (
                        <span className="ml-0.5 px-1 py-0.2 text-[10px] font-bold rounded-full bg-emerald-700 text-emerald-100">
                            {unapprovedCount}
                        </span>
                    )}
                </Button>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
                <Button
                    variant="default"
                    size="sm"
                    onClick={() =>
                        handleBulkDelete(selectedRows, onClearSelection)
                    }
                    className="h-7 px-2.5 text-xs font-semibold rounded-md bg-rose-600 hover:bg-rose-500 text-white shadow-xs transition-all duration-200 flex items-center gap-1.5 cursor-pointer border border-rose-500/30"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                </Button>
            </motion.div>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearSelection}
                    className="h-7 px-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer flex items-center gap-1"
                >
                    <X className="w-3.5 h-3.5" />
                    <span>Clear</span>
                </Button>
            </motion.div>
        </div>
    );
}

