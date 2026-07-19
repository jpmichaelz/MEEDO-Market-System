import { Download } from 'lucide-react';
import type { PaymentHistoryItem, Period } from '../type';
import { exportSelectedCSV } from '../utils';

interface BulkActionsProps {
    selectedRows: PaymentHistoryItem[];
    onClearSelection: () => void;
    period: Period;
}

export function BulkActions({ selectedRows, onClearSelection, period }: BulkActionsProps) {
    return (
        <div className="flex items-center gap-3">
            <button
                onClick={() => exportSelectedCSV(selectedRows, period)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-all shadow-sm cursor-pointer"
            >
                <Download className="w-3.5 h-3.5" />
                Export Selected
            </button>
            <button
                onClick={onClearSelection}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-300 transition-all dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 cursor-pointer"
            >
                Clear Selection
            </button>
        </div>
    );
}
