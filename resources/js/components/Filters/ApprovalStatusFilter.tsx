import { CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Import shared type
type ApprovalStatus = '' | 'pending' | 'approved' | 'rejected';

interface ApprovalStatusFilterProps {
    value: ApprovalStatus;
    onChange: (value: ApprovalStatus) => void;
    className?: string;
}

export default function ApprovalStatusFilter({
    value,
    onChange,
    className = '',
}: ApprovalStatusFilterProps) {
    const toggleStatus = () => {
        // Toggle between all, pending, approved, rejected
        let nextStatus: ApprovalStatus;
        if (value === '') {
            nextStatus = 'pending';
        } else if (value === 'pending') {
            nextStatus = 'approved';
        } else if (value === 'approved') {
            nextStatus = 'rejected';
        } else {
            nextStatus = '';
        }
        onChange(nextStatus);
    };

    const getStatusIcon = () => {
        if (value === 'pending') {
            return <Clock className="w-4 h-4" />;
        } else if (value === 'approved') {
            return <CheckCircle className="w-4 h-4" />;
        } else if (value === 'rejected') {
            return <CheckCircle className="w-4 h-4" />;
        } else {
            return <CheckCircle className="w-4 h-4 opacity-50" />;
        }
    };

    const getStatusText = () => {
        if (value === 'pending') {
            return 'Pending';
        } else if (value === 'approved') {
            return 'Approved';
        } else if (value === 'rejected') {
            return 'Rejected';
        } else {
            return 'Status';
        }
    };

    const getButtonStyles = () => {
        const baseStyles =
            'h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-colors';

        if (value === 'pending') {
            return `${baseStyles} bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-950 border-yellow-300 dark:border-yellow-700`;
        } else if (value === 'approved') {
            return `${baseStyles} bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-950 border-green-300 dark:border-green-700`;
        } else if (value === 'rejected') {
            return `${baseStyles} bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950 border-red-300 dark:border-red-700`;
        } else {
            return `${baseStyles} bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700`;
        }
    };

    return (
        <Button
            variant="outline"
            onClick={toggleStatus}
            className={`${getButtonStyles()} ${className}`}
        >
            {getStatusIcon()}
            <span className="font-semibold">{getStatusText()}</span>
        </Button>
    );
}
