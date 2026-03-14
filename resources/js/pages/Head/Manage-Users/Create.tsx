// components/modals/CreateUserModal.tsx
import { useForm } from '@inertiajs/react';
import { AtSign, Lock, Mail, Phone, User, UserPlus } from 'lucide-react';
import { useState } from 'react';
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
import { cn } from '@/lib/utils';

interface CreateUserModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateUserModal({ open, onOpenChange }: CreateUserModalProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: '',
        last_name: '',
        username: '',
        email: '',
        contact_number: '',
        role: 'market_supervisor',
        password: '',
        password_confirmation: '',
    });

    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);

        post('/head/users', {
            onSuccess: () => {
                // sonner success call
                toast.success('User Created Successfully', {
                    description: `${data.first_name} ${data.last_name} has been added as Market Supervisor.`,
                });

                reset();
                setSubmitted(false);
                onOpenChange(false);
            },
            onError: () => {
                setSubmitted(false);
                toast.error('Form Submitted Failed', {
                    description: 'Please check your inputs and try again.',
                });
            },
        });
    };

    const handleClose = () => {
        reset();
        setSubmitted(false);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] md:max-w-3xl p-0 overflow-hidden border-none shadow-2xl">
                {/* Compact Dark Header */}
                <DialogHeader className="relative px-6 py-4 text-left bg-[#0f172a] border-b border-white/5 overflow-hidden">
                    <div className="absolute -top-6 -right-6 w-24 h-24 bg-blue-500/10 blur-2xl rounded-full" />

                    <div className="relative flex items-center gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-400/20">
                            <UserPlus size={16} className="text-blue-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-bold tracking-tight text-white">
                                Create New User
                            </DialogTitle>
                            <DialogDescription className="text-slate-400 text-[11px] font-medium">
                                Initialize a new account with specific access
                                roles.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Compact Form Body */}
                <form
                    onSubmit={handleSubmit}
                    className="px-6 py-5 bg-slate-50/50 dark:bg-slate-950"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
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
                                        setData('first_name', e.target.value)
                                    }
                                    placeholder="Juan"
                                    className={cn(
                                        'h-9 pl-9 text-xs bg-white border-slate-200 focus:ring-1 focus:ring-blue-500/20 transition-all',
                                        submitted &&
                                            errors.first_name &&
                                            'border-red-500 bg-red-50/50',
                                    )}
                                />
                            </div>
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
                                        setData('last_name', e.target.value)
                                    }
                                    placeholder="Dela Cruz"
                                    className="h-9 pl-9 text-xs bg-white border-slate-200 focus:ring-1 focus:ring-blue-500/20 transition-all"
                                />
                            </div>
                        </div>

                        {/* Username */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="username"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                Username
                            </Label>
                            <div className="relative group">
                                <AtSign
                                    size={14}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                                />
                                <Input
                                    id="username"
                                    value={data.username}
                                    onChange={(e) =>
                                        setData('username', e.target.value)
                                    }
                                    placeholder="juan_delacruz"
                                    className={cn(
                                        'h-9 pl-9 text-xs bg-white border-slate-200 focus:ring-1 focus:ring-blue-500/20 transition-all',
                                        submitted &&
                                            errors.username &&
                                            'border-red-500 bg-red-50/50',
                                    )}
                                />
                            </div>
                        </div>

                        {/* Email - Now in same row as username */}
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
                                        setData('email', e.target.value)
                                    }
                                    placeholder="juan.delacruz@meedo.gov"
                                    className={cn(
                                        'h-9 pl-9 text-xs bg-white border-slate-200 focus:ring-1 focus:ring-blue-500/20 transition-all',
                                        submitted &&
                                            errors.email &&
                                            'border-red-500 bg-red-50/50',
                                    )}
                                />
                            </div>
                        </div>

                        {/* Role */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="role"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                Role
                            </Label>
                            <select
                                id="role"
                                value={data.role}
                                onChange={(e) =>
                                    setData('role', e.target.value)
                                }
                                className="h-9 w-full text-xs bg-white border border-slate-200 rounded-md px-3 focus:ring-1 focus:ring-blue-500/20 transition-all"
                            >
                                <option value="market_supervisor">
                                    Market Supervisor
                                </option>
                                <option value="revenue_clerk_collector">
                                    RCC (Revenue Clerk Collector)
                                </option>
                            </select>
                        </div>

                        {/* Contact Number */}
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
                                    value={data.contact_number}
                                    onChange={(e) =>
                                        setData(
                                            'contact_number',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="09123456789"
                                    className="h-9 pl-9 text-xs bg-white border-slate-200"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="password"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                Password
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
                                        setData('password', e.target.value)
                                    }
                                    placeholder="•••••••••"
                                    className="h-9 pl-9 text-xs bg-white border-slate-200"
                                />
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-1">
                            <Label
                                htmlFor="password_confirmation"
                                className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1"
                            >
                                Confirm Password
                            </Label>
                            <div className="relative group">
                                <Lock
                                    size={14}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                                />
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) =>
                                        setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="•••••••••"
                                    className="h-9 pl-9 text-xs bg-white border-slate-200"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Action Footer */}
                    <DialogFooter className="mt-6 pt-4 border-t border-slate-200/60 gap-3">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={handleClose}
                            className="h-8 text-[11px] font-bold text-slate-500 hover:text-slate-900"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-8 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shadow-sm shadow-blue-500/20 active:scale-95 transition-all"
                        >
                            {processing ? 'Processing...' : 'Create Account'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
