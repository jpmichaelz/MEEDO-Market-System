import { useForm } from '@inertiajs/react';
import { CheckCircle2, Lock, Mail, Phone, User, UserCog } from 'lucide-react';
import React, { useState } from 'react';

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
import { cn } from '@/lib/utils';

interface User {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
    role: string;
}

interface EditUserModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user: User | null;
}

const ROLE_OPTIONS = [
    { value: 'market_supervisor', label: 'Market Supervisor' },
    {
        value: 'revenue_clerk_collector',
        label: 'RCC (Revenue Clerk Collector)',
    },
    { value: 'vendor', label: 'Vendor' },
];

export function EditUserModal({
    open,
    onOpenChange,
    user,
}: EditUserModalProps) {
    const { data, setData, put, processing, errors, reset, clearErrors } =
        useForm({
            first_name: user?.first_name || '',
            last_name: user?.last_name || '',
            email: user?.email || '',
            contact_number: user?.contact_number || '',
            role: user?.role || '',
            password: '',
            password_confirmation: '',
        });

    const [submitted, setSubmitted] = useState(false);

    const handleFieldChange = (field: keyof typeof data, value: string) => {
        setData(field, value);
        if (errors[field]) {
            clearErrors(field);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setSubmitted(true);

        put(`/head/users/${user.user_id}`, {
            onSuccess: () => {
                reset();
                clearErrors();
                setSubmitted(false);
                onOpenChange(false);
            },
            onError: () => {
                setSubmitted(false);
            },
        });
    };

    const handleClose = () => {
        reset();
        clearErrors();
        setSubmitted(false);
        onOpenChange(false);
    };

    React.useEffect(() => {
        if (user) {
            setData({
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                contact_number: user.contact_number,
                role: user.role,
                password: '',
                password_confirmation: '',
            });
        }
    }, [user, setData]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] md:max-w-3xl p-0 overflow-hidden border-none shadow-2xl">
                {/* Enhanced Header: Consistent with Create Modal */}
                <DialogHeader className="relative px-6 py-4 text-left bg-[#0f172a] border-b border-white/5 overflow-hidden">
                    <div className="absolute -top-6 -right-6 w-24 h-24 bg-blue-500/10 blur-2xl rounded-full" />

                    <div className="relative flex items-center gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-400/20">
                            <UserCog size={16} className="text-blue-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-bold tracking-tight text-white">
                                Edit User Profile
                            </DialogTitle>
                            <DialogDescription className="text-slate-400 text-[11px] font-medium">
                                Modify existing credentials or update system
                                roles.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Compact Form Body with Shaded Surface */}
                <form
                    onSubmit={handleSubmit}
                    className="px-6 py-5 bg-slate-50/50 dark:bg-slate-950"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-3.5">
                        {/* First Name */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="first_name"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                First Name
                            </Label>
                            <div className="relative group">
                                <User
                                    size={14}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                                />
                                <Input
                                    id="first_name"
                                    value={data.first_name}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'first_name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Juan"
                                    className={cn(
                                        'h-9 pl-9 text-xs bg-white border-slate-200 focus:ring-1 focus:ring-blue-500/20 transition-all',
                                        errors.first_name &&
                                            'border-red-500 bg-red-50/50',
                                    )}
                                />
                            </div>
                            {errors.first_name && (
                                <p className="text-[11px] text-red-500 font-medium ml-1 mt-0.5">
                                    {errors.first_name}
                                </p>
                            )}
                        </div>

                        {/* Last Name */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="last_name"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                Last Name
                            </Label>
                            <div className="relative group">
                                <User
                                    size={14}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                                />
                                <Input
                                    id="last_name"
                                    value={data.last_name}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'last_name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Dela Cruz"
                                    className={cn(
                                        'h-9 pl-9 text-xs bg-white border-slate-200',
                                        errors.last_name &&
                                            'border-red-500 bg-red-50/30',
                                    )}
                                />
                            </div>
                            {errors.last_name && (
                                <p className="text-[11px] text-red-500 font-medium ml-1 mt-0.5">
                                    {errors.last_name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="email"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                Email Address
                            </Label>
                            <div className="relative group">
                                <Mail
                                    size={14}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                                />
                                <Input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'email',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="juan@example.com"
                                    className={cn(
                                        'h-9 pl-9 text-xs bg-white border-slate-200',
                                        errors.email &&
                                            'border-red-500 bg-red-50/30',
                                    )}
                                />
                            </div>
                            {errors.email && (
                                <p className="text-[11px] text-red-500 font-medium ml-1 mt-0.5">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Contact */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="contact_number"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                Contact Number
                            </Label>
                            <div className="relative group">
                                <Phone
                                    size={14}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                                />
                                <Input
                                    id="contact_number"
                                    type="tel"
                                    maxLength={11}
                                    value={data.contact_number}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'contact_number',
                                            e.target.value
                                                .replace(/\D/g, '')
                                                .slice(0, 11),
                                        )
                                    }
                                    placeholder="09123456789"
                                    className={cn(
                                        'h-9 pl-9 text-xs bg-white border-slate-200',
                                        errors.contact_number &&
                                            'border-red-500 bg-red-50/30',
                                    )}
                                />
                            </div>
                            {errors.contact_number && (
                                <p className="text-[11px] text-red-500 font-medium ml-1 mt-0.5">
                                    {errors.contact_number}
                                </p>
                            )}
                        </div>

                        {/* Role Selection */}
                        <div className="space-y-1 md:col-span-2">
                            <Label
                                htmlFor="role"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                System Access Level
                            </Label>
                            <select
                                id="role"
                                value={data.role}
                                onChange={(e) =>
                                    handleFieldChange('role', e.target.value)
                                }
                                className={cn(
                                    'flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-xs focus:ring-1 focus:ring-blue-500/20 outline-none transition-all',
                                    errors.role &&
                                        'border-red-500 bg-red-50/30',
                                )}
                            >
                                {ROLE_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            {errors.role && (
                                <p className="text-[11px] text-red-500 font-medium ml-1 mt-0.5">
                                    {errors.role}
                                </p>
                            )}
                        </div>

                        {/* Password Fields */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="password"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                New Password
                            </Label>
                            <div className="relative group">
                                <Lock
                                    size={14}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                                />
                                <Input
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'password',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Leave empty to keep current"
                                    className={cn(
                                        'h-9 pl-9 text-xs bg-white border-slate-200',
                                        errors.password &&
                                            'border-red-500 bg-red-50/30',
                                    )}
                                />
                            </div>
                            {errors.password && (
                                <p className="text-[11px] text-red-500 font-medium ml-1 mt-0.5">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1">
                            <Label
                                htmlFor="password_confirmation"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                Confirm Changes
                            </Label>
                            <div className="relative group">
                                <CheckCircle2
                                    size={14}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                                />
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Confirm new password"
                                    className="h-9 pl-9 text-xs bg-white border-slate-200"
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-end gap-3">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={handleClose}
                            className="h-8 text-[11px] font-bold text-slate-400 hover:text-slate-900 px-3 transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-8 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shadow-sm active:scale-95 transition-all"
                        >
                            {processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
