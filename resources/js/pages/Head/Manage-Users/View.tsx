import {
    Edit,
    Eye,
    Image as ImageIcon,
    Mail,
    Phone,
    User,
    UserCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';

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
    status?: 'active' | 'inactive' | 'suspended';
    image_url?: string;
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

const STATUS_LABELS: Record<string, string> = {
    active: 'Active',
    inactive: 'Inactive',
    suspended: 'Suspended',
};

const STATUS_COLORS: Record<string, string> = {
    active: 'bg-green-500',
    inactive: 'bg-gray-500',
    suspended: 'bg-red-500',
};

const STATUS_TEXT_COLORS: Record<string, string> = {
    active: 'text-green-700',
    inactive: 'text-gray-700',
    suspended: 'text-red-700',
};

export function ViewUserModal({
    open,
    onOpenChange,
    user,
}: ViewUserModalProps) {
    const [currentStatus, setCurrentStatus] =
        useState<User['status']>('active');
    const [isEditingStatus, setIsEditingStatus] = useState(false);

    useEffect(() => {
        if (user?.status) {
            setTimeout(() => setCurrentStatus(user.status), 0);
        }
    }, [user]);

    const handleStatusChange = (newStatus: User['status']) => {
        setIsEditingStatus(false);
        // TODO: Add API call to update status in database
        console.log(
            'Status updated to:',
            newStatus,
            'for user:',
            user?.user_id,
        );
        // Update state after API call would complete
        setCurrentStatus(newStatus);
    };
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
            <DialogContent className="sm:max-w-[500px] md:max-w-4xl p-0 overflow-hidden border-none shadow-2xl h-[90vh] max-h-[90vh]">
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

                {/* View Body - Two Column Layout */}
                <div className="px-6 py-6 bg-slate-50/50 dark:bg-slate-950 flex-1 overflow-hidden">
                    <div className="flex flex-col md:flex-row gap-8 h-full">
                        {/* LEFT COLUMN: User Details */}
                        <div className="flex-[2] space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                                {/* First Name */}
                                <div className="space-y-1">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                        First Name
                                    </div>
                                    <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                        <User
                                            size={14}
                                            className="text-slate-400"
                                        />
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
                                        <User
                                            size={14}
                                            className="text-slate-400"
                                        />
                                        <span className="text-xs text-slate-900 font-medium">
                                            {user?.last_name || 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="space-y-1 sm:col-span-2">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                        Email Address
                                    </div>
                                    <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                        <Mail
                                            size={14}
                                            className="text-slate-400"
                                        />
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
                                        <Phone
                                            size={14}
                                            className="text-slate-400"
                                        />
                                        <span className="text-xs text-slate-900 font-medium">
                                            {user?.contact_number || 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                {/* Role */}
                                <div className="space-y-1">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                        Access Level
                                    </div>
                                    <div className="flex items-center gap-2 h-9 px-3 bg-white border border-slate-200 rounded-md">
                                        <UserCheck
                                            size={14}
                                            className="text-slate-400"
                                        />
                                        <span className="text-xs text-slate-900 font-medium">
                                            {user?.role
                                                ? ROLE_LABELS[user.role] ||
                                                  user.role
                                                : 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                {/* User ID */}
                                <div className="space-y-1">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                        User ID
                                    </div>
                                    <div className="flex items-center h-9 px-3 bg-white border border-slate-200 rounded-md">
                                        <span className="text-xs text-slate-900 font-medium">
                                            #{user?.user_id || 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="space-y-1">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                        Account Status
                                    </div>
                                    {isEditingStatus ? (
                                        <div className="flex items-center gap-2 h-9 px-2 bg-white border border-slate-200 rounded-md">
                                            <select
                                                value={
                                                    currentStatus || 'active'
                                                }
                                                onChange={(e) => {
                                                    const newStatus = e.target
                                                        .value as User['status'];
                                                    handleStatusChange(
                                                        newStatus,
                                                    );
                                                }}
                                                className="text-xs font-medium bg-transparent border-none outline-none flex-1"
                                            >
                                                <option value="active">
                                                    Active
                                                </option>
                                                <option value="inactive">
                                                    Inactive
                                                </option>
                                                <option value="suspended">
                                                    Suspended
                                                </option>
                                            </select>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    setIsEditingStatus(false)
                                                }
                                                className="h-6 w-6 p-0"
                                            >
                                                ×
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between h-9 px-3 bg-white border border-slate-200 rounded-md">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`w-2 h-2 rounded-full ${STATUS_COLORS[currentStatus || 'active']}`}
                                                />
                                                <span
                                                    className={`text-xs font-medium ${STATUS_TEXT_COLORS[currentStatus || 'active']}`}
                                                >
                                                    {
                                                        STATUS_LABELS[
                                                            currentStatus ||
                                                                'active'
                                                        ]
                                                    }
                                                </span>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    setIsEditingStatus(
                                                        !isEditingStatus,
                                                    )
                                                }
                                                className="h-6 w-6 p-0"
                                            >
                                                <Edit
                                                    size={12}
                                                    className="text-slate-500"
                                                />
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {/* Created At */}
                                <div className="space-y-1">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                        Created At
                                    </div>
                                    <div className="flex items-center h-9 px-3 bg-white border border-slate-200 rounded-md">
                                        <span className="text-xs text-slate-600">
                                            {formatDate(user?.created_at)}
                                        </span>
                                    </div>
                                </div>

                                {/* Last Updated */}
                                <div className="space-y-1">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                                        Last Updated
                                    </div>
                                    <div className="flex items-center h-9 px-3 bg-white border border-slate-200 rounded-md">
                                        <span className="text-xs text-slate-600">
                                            {formatDate(user?.updated_at)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: User Image */}
                        <div className="flex-1 flex flex-col items-center">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 self-start md:self-center">
                                Letter Of Intent
                            </div>
                            <div className="relative group">
                                <div className="p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
                                    {user?.image_url ? (
                                        <img
                                            src={user.image_url}
                                            alt="Profile"
                                            className="w-40 h-40 md:w-48 md:h-48 object-cover rounded-lg border border-slate-100"
                                            onError={(e) => {
                                                e.currentTarget.src =
                                                    '/Images/placeholder-avatar.png';
                                            }}
                                        />
                                    ) : (
                                        <div className="w-40 h-40 md:w-48 md:h-48 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200 flex flex-col items-center justify-center">
                                            <ImageIcon
                                                size={32}
                                                className="text-slate-300 mb-2"
                                            />
                                            <span className="text-[10px] text-slate-400 font-medium">
                                                No Image Available
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Footer */}
                    <DialogFooter className="mt-8 pt-4 border-t border-slate-200/60">
                        <Button
                            type="button"
                            onClick={() => onOpenChange(false)}
                            className="h-8 px-8 bg-slate-800 hover:bg-slate-900 text-white font-bold text-[11px] shadow-sm active:scale-95 transition-all"
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
