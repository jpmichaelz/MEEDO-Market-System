import { Eye, Mail, Phone, User, UserCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface User {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
    role: string;
    created_at?: string;
    updated_at?: string;
}

interface ViewUserModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user: User | null;
}

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    market_supervisor: 'Market Supervisor',
    accountant_officer: 'Revenue Collector',
};

export function ViewUserModal({
    open,
    onOpenChange,
    user,
}: ViewUserModalProps) {
    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] md:max-w-3xl p-0 overflow-hidden border-none shadow-2xl">
                {/* Enhanced Header */}
                <DialogHeader className="relative px-6 py-4 text-left bg-[#0f172a] border-b border-white/5 overflow-hidden">
                    <div className="absolute -top-6 -right-6 w-24 h-24 bg-blue-500/10 blur-2xl rounded-full" />

                    <div className="relative flex items-center gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-400/20">
                            <Eye size={16} className="text-blue-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-bold tracking-tight text-white">
                                User Details
                            </DialogTitle>
                            <DialogDescription className="text-slate-400 text-[11px] font-medium">
                                View comprehensive user profile and system
                                information.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* View Body */}
                <div className="px-6 py-5 bg-slate-50/50 dark:bg-slate-950">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-3.5">
                        {/* First Name */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                First Name
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <User size={14} className="text-slate-400" />
                                <span className="text-xs text-slate-900 font-medium">
                                    {user?.first_name || 'N/A'}
                                </span>
                            </div>
                        </div>

                        {/* Last Name */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                Last Name
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <User size={14} className="text-slate-400" />
                                <span className="text-xs text-slate-900 font-medium">
                                    {user?.last_name || 'N/A'}
                                </span>
                            </div>
                        </div>

                        {/* Email */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                Email Address
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <Mail size={14} className="text-slate-400" />
                                <span className="text-xs text-slate-900 font-medium truncate">
                                    {user?.email || 'N/A'}
                                </span>
                            </div>
                        </div>

                        {/* Contact */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                Contact Number
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <Phone size={14} className="text-slate-400" />
                                <span className="text-xs text-slate-900 font-medium">
                                    {user?.contact_number || 'N/A'}
                                </span>
                            </div>
                        </div>

                        {/* Role */}
                        <div className="space-y-1 md:col-span-2">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                System Access Level
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <UserCheck
                                    size={14}
                                    className="text-slate-400"
                                />
                                <span className="text-xs text-slate-900 font-medium">
                                    {user?.role
                                        ? ROLE_LABELS[user.role] || user.role
                                        : 'N/A'}
                                </span>
                            </div>
                        </div>

                        {/* User ID */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                User ID
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <span className="text-xs text-slate-900 font-medium">
                                    #{user?.user_id || 'N/A'}
                                </span>
                            </div>
                        </div>

                        {/* Status Badge */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                Account Status
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                    <span className="text-xs text-green-700 font-medium">
                                        Active
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Timestamps */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                Created At
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <span className="text-xs text-slate-600">
                                    {formatDate(user?.created_at)}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                Last Updated
                            </div>
                            <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                <span className="text-xs text-slate-600">
                                    {formatDate(user?.updated_at)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action Footer */}
                    <DialogFooter className="mt-6 pt-4 border-t border-slate-200/60">
                        <Button
                            type="button"
                            onClick={() => onOpenChange(false)}
                            className="h-8 px-6 bg-slate-600 hover:bg-slate-700 text-white font-bold text-[11px] shadow-sm active:scale-95 transition-all"
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
