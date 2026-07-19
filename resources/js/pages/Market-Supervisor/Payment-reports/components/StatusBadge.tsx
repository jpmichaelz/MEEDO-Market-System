import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function PaymentStatusBadge({ status }: { status: string }) {
    switch (status) {
        case 'Paid':
            return (
                <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30 font-medium px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                    <CheckCircle className="w-3 h-3" />
                    Paid
                </Badge>
            );
        case 'Partial Pay':
            return (
                <Badge className="bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30 font-medium px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                    <Clock className="w-3 h-3" />
                    Partial
                </Badge>
            );
        case 'Overdue':
            return (
                <Badge className="bg-rose-500/10 text-rose-700 border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/30 font-medium px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                    <AlertTriangle className="w-3 h-3" />
                    Overdue
                </Badge>
            );
        default:
            return <Badge variant="secondary">{status}</Badge>;
    }
}

export function StallStatusBadge({ status }: { status: string }) {
    if (status === 'occupied') {
        return (
            <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30 font-semibold px-2 py-0.5 rounded-full">
                Occupied
            </Badge>
        );
    } else if (status === 'reserved') {
        return (
            <Badge className="bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30 font-semibold px-2 py-0.5 rounded-full">
                Reserved
            </Badge>
        );
    } else {
        return (
            <Badge className="bg-slate-100 text-slate-600 border-slate-200 dark:bg-gray-800 dark:text-slate-400 dark:border-gray-700 font-semibold px-2 py-0.5 rounded-full">
                Vacant
            </Badge>
        );
    }
}
