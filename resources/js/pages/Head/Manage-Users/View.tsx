import {
    Activity,
    AlertCircle,
    Calendar,
    CheckCircle2,
    Clock,
    Copy,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    Lock,
    Mail,
    Phone,
    Shield,
    ShieldAlert,
    ShieldCheck,
    Unlock,
    User as UserIcon,
    UserCheck,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { User } from './types';

interface PrivilegedUserData {
    user_id: number;
    username: string;
    role: string;
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
    employment_status: string;
    position: string;
    email_verified_at: string | null;
    two_factor_enabled: boolean;
    must_change_password: boolean;
    created_at: string | null;
    updated_at: string | null;
    recent_logs: Array<{
        action: string;
        description: string;
        ip_address: string | null;
        created_at: string;
    }>;
}

interface ViewUserModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user: User | null;
    onOpenResetPassword?: (user: User) => void;
}

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    market_supervisor: 'Market Supervisor',
    revenue_clerk_collector: 'Revenue Clerk Collector',
    head: 'Head Administrator',
};

export function ViewUserModal({
    open,
    onOpenChange,
    user,
    onOpenResetPassword,
}: ViewUserModalProps) {
    const [headPassword, setHeadPassword] = useState('');
    const [showHeadPassword, setShowHeadPassword] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [privilegedData, setPrivilegedData] =
        useState<PrivilegedUserData | null>(null);

    // Reset verification state when modal closes or target user changes
    useEffect(() => {
        if (!open) {
            setHeadPassword('');
            setShowHeadPassword(false);
            setIsUnlocked(false);
            setErrorMsg('');
            setPrivilegedData(null);
        }
    }, [open, user?.user_id]);

    const handleVerifyPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !headPassword) return;

        setIsVerifying(true);
        setErrorMsg('');

        try {
            const csrfToken =
                (
                    document.querySelector(
                        'meta[name="csrf-token"]',
                    ) as HTMLMetaElement
                )?.content || '';

            const response = await fetch(
                `/head/users/${user.user_id}/privileged-details`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    body: JSON.stringify({ head_password: headPassword }),
                },
            );

            const result = await response.json();

            if (!response.ok) {
                const message =
                    result?.errors?.head_password?.[0] ||
                    result?.message ||
                    'Verification failed. Please check your password.';
                setErrorMsg(message);
                return;
            }

            setPrivilegedData(result);
            setIsUnlocked(true);
            setHeadPassword('');
            toast.success('Security Clearance Granted', {
                description: `Unlocked credentials for ${result.first_name} ${result.last_name}`,
            });
        } catch {
            setErrorMsg('Network error. Unable to verify password.');
        } finally {
            setIsVerifying(false);
        }
    };

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.info('Copied to Clipboard', { description: `${label}: ${text}` });
    };

    const formatDate = (dateString?: string | null) => {
        if (!dateString) return 'Not recorded';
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
            <DialogContent className="sm:max-w-[550px] md:max-w-2xl p-0 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl bg-white dark:bg-slate-950 max-h-[90vh] flex flex-col">
                {/* Header */}
                <DialogHeader className="relative px-6 py-4.5 text-left bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border-b border-slate-800 shrink-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-indigo-500/20 rounded-xl border border-indigo-400/30 text-indigo-400">
                                {isUnlocked ? (
                                    <ShieldCheck size={20} className="text-emerald-400" />
                                ) : (
                                    <ShieldAlert size={20} className="text-amber-400" />
                                )}
                            </div>
                            <div>
                                <DialogTitle className="text-base font-semibold text-white flex items-center gap-2">
                                    Account Security Dossier
                                    {isUnlocked && (
                                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                            Unlocked
                                        </span>
                                    )}
                                </DialogTitle>
                                <DialogDescription className="text-slate-400 text-xs mt-0.5">
                                    {isUnlocked
                                        ? `Authenticated profile for ${privilegedData?.first_name} ${privilegedData?.last_name}`
                                        : `Protected account: #${user?.user_id} - ${user?.first_name} ${user?.last_name}`}
                                </DialogDescription>
                            </div>
                        </div>

                        {isUnlocked && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setIsUnlocked(false);
                                    setPrivilegedData(null);
                                }}
                                className="h-7 text-xs text-slate-400 hover:text-white hover:bg-slate-800/80 gap-1.5"
                            >
                                <Lock size={12} />
                                Re-lock
                            </Button>
                        )}
                    </div>
                </DialogHeader>

                {/* Body Content */}
                <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50 dark:bg-slate-950/50 space-y-5">
                    {!isUnlocked ? (
                        /* STAGE 1: STEP-UP PASSWORD CONFIRMATION */
                        <form onSubmit={handleVerifyPassword} className="space-y-4 py-2">
                            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/80 dark:bg-amber-950/20 p-4 text-left">
                                <div className="flex items-start gap-3">
                                    <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                                    <div className="space-y-1">
                                        <h4 className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                                            Head Administrator Authentication Required
                                        </h4>
                                        <p className="text-[11px] text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
                                            This dossier contains sensitive credentials, verified contact info, security flags, and activity logs. Enter your Head password to confirm authorization.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2 text-left">
                                <Label
                                    htmlFor="head-password-input"
                                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                >
                                    Confirm Head Password
                                </Label>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <Input
                                        id="head-password-input"
                                        type={showHeadPassword ? 'text' : 'password'}
                                        placeholder="Enter your Head account password"
                                        value={headPassword}
                                        onChange={(e) => {
                                            setHeadPassword(e.target.value);
                                            setErrorMsg('');
                                        }}
                                        className="pl-9 pr-10 h-10 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                                        autoFocus
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowHeadPassword(!showHeadPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                    >
                                        {showHeadPassword ? (
                                            <EyeOff size={15} />
                                        ) : (
                                            <Eye size={15} />
                                        )}
                                    </button>
                                </div>

                                {errorMsg && (
                                    <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium mt-1">
                                        <AlertCircle size={13} />
                                        <span>{errorMsg}</span>
                                    </div>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={isVerifying || !headPassword}
                                className="w-full h-10 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-xs shadow-md shadow-indigo-500/20 rounded-lg transition-all flex items-center justify-center gap-2 mt-2"
                            >
                                {isVerifying ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" />
                                        <span>Verifying Credentials...</span>
                                    </>
                                ) : (
                                    <>
                                        <Unlock size={14} />
                                        <span>Verify & Unlock Full Account Details</span>
                                    </>
                                )}
                            </Button>
                        </form>
                    ) : privilegedData ? (
                        /* STAGE 2: UNLOCKED FULL ACCOUNT DOSSIER */
                        <div className="space-y-4 text-left">
                            {/* Summary Badge Card */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-sm border border-indigo-200 dark:border-indigo-800">
                                        {privilegedData.first_name[0] || 'U'}
                                        {privilegedData.last_name[0] || ''}
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                            {privilegedData.first_name} {privilegedData.last_name}
                                        </h3>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                            User #{privilegedData.user_id} • @{privilegedData.username}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                                        {ROLE_LABELS[privilegedData.role] || privilegedData.role}
                                    </span>
                                    <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 capitalize">
                                        {privilegedData.employment_status}
                                    </span>
                                </div>
                            </div>

                            {/* Credentials Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* Username */}
                                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                            Login Username
                                        </span>
                                        <span className="text-xs font-mono font-semibold text-slate-900 dark:text-white">
                                            {privilegedData.username}
                                        </span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-slate-400 hover:text-slate-600"
                                        onClick={() => copyToClipboard(privilegedData.username, 'Username')}
                                        title="Copy Username"
                                    >
                                        <Copy size={13} />
                                    </Button>
                                </div>

                                {/* Official Email */}
                                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                                    <div className="min-w-0 pr-2">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                            Official Email
                                        </span>
                                        <span className="text-xs font-medium text-slate-900 dark:text-white truncate block">
                                            {privilegedData.email}
                                        </span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-slate-400 hover:text-slate-600 shrink-0"
                                        onClick={() => copyToClipboard(privilegedData.email, 'Email')}
                                        title="Copy Email"
                                    >
                                        <Copy size={13} />
                                    </Button>
                                </div>

                                {/* Contact Number */}
                                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                            Contact Number
                                        </span>
                                        <span className="text-xs font-mono font-medium text-slate-900 dark:text-white">
                                            {privilegedData.contact_number}
                                        </span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-slate-400 hover:text-slate-600"
                                        onClick={() => copyToClipboard(privilegedData.contact_number, 'Contact Number')}
                                        title="Copy Contact"
                                    >
                                        <Copy size={13} />
                                    </Button>
                                </div>

                                {/* Assigned Position */}
                                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                        Assigned Position
                                    </span>
                                    <span className="text-xs font-medium text-slate-900 dark:text-white">
                                        {privilegedData.position}
                                    </span>
                                </div>
                            </div>

                            {/* Security Flags */}
                            <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Security & Authentication Status
                                </span>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                        <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                                        <span>2FA: {privilegedData.two_factor_enabled ? 'Active' : 'Off'}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                        <Clock size={13} className="text-blue-500 shrink-0" />
                                        <span>
                                            Must Reset PWD: {privilegedData.must_change_password ? 'Yes' : 'No'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 col-span-2 sm:col-span-1">
                                        <Calendar size={13} className="text-indigo-500 shrink-0" />
                                        <span>Verified: {privilegedData.email_verified_at ? 'Yes' : 'Pending'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Activity Audit */}
                            <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                        <Activity size={12} className="text-indigo-500" />
                                        Recent Account Activity
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                        Last {privilegedData.recent_logs.length} entries
                                    </span>
                                </div>

                                {privilegedData.recent_logs.length === 0 ? (
                                    <p className="text-xs text-slate-400 py-2">No activity recorded for this account yet.</p>
                                ) : (
                                    <div className="space-y-1.5">
                                        {privilegedData.recent_logs.map((log, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-[11px]"
                                            >
                                                <div className="min-w-0 pr-2">
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                                                        [{log.action}]
                                                    </span>{' '}
                                                    <span className="text-slate-600 dark:text-slate-400 truncate">
                                                        {log.description}
                                                    </span>
                                                </div>
                                                <span className="text-[10px] text-slate-400 font-mono shrink-0">
                                                    {formatDate(log.created_at)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Footer */}
                <DialogFooter className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 flex items-center justify-between">
                    <div>
                        {isUnlocked && user && onOpenResetPassword && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    onOpenChange(false);
                                    onOpenResetPassword(user);
                                }}
                                className="h-8 px-3 text-xs text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 gap-1.5 font-medium"
                            >
                                <KeyRound size={13} />
                                Reset Account Password
                            </Button>
                        )}
                    </div>
                    <Button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="h-8 px-5 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-medium text-xs rounded-lg transition-all"
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
