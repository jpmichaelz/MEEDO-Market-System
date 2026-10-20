// components/modals/CreateUserModal.tsx
import { useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    AtSign,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Mail,
    Phone,
    Shield,
    User,
    UserPlus,
} from 'lucide-react';
import { useEffect, useState } from 'react';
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
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            first_name: '',
            last_name: '',
            username: '',
            email: '',
            contact_number: '',
            role: '',
            password: '',
            password_confirmation: '',
        });

    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (!open) {
            reset();
            clearErrors();
            setShowPassword(false);
        }
    }, [open]);

    const handleFieldChange = (field: keyof typeof data, value: string) => {
        setData(field, value);
        if (errors[field]) {
            clearErrors(field);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        post('/head/users', {
            onSuccess: () => {
                toast.success('User Created Successfully', {
                    description: `${data.first_name} ${data.last_name} has been added to the system.`,
                });

                reset();
                clearErrors();
                setShowPassword(false);
                onOpenChange(false);
            },
            onError: () => {
                toast.error('Failed to Create User', {
                    description:
                        'Please review the highlighted fields and try again.',
                });
            },
        });
    };

    const handleClose = () => {
        reset();
        clearErrors();
        setShowPassword(false);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px] md:max-w-3xl p-0 overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-2xl rounded-2xl bg-white dark:bg-slate-950">
                {/* Header */}
                <DialogHeader className="relative px-6 py-5 text-left bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 border-b border-slate-800/80 overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-36 h-36 bg-indigo-500/15 blur-3xl rounded-full pointer-events-none" />
                    <div className="absolute top-0 right-1/4 w-24 h-24 bg-blue-500/10 blur-2xl rounded-full pointer-events-none" />

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-3.5">
                            <div className="p-2.5 bg-gradient-to-br from-indigo-500/20 to-blue-500/20 rounded-xl border border-indigo-400/30 shadow-inner">
                                <UserPlus
                                    size={20}
                                    className="text-indigo-400"
                                />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
                                    Create New User
                                </DialogTitle>
                                <DialogDescription className="text-slate-400 text-xs mt-0.5 font-normal">
                                    Initialize a new account with assigned roles
                                    and credentials.
                                </DialogDescription>
                            </div>
                        </div>
                        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-[11px] font-medium">
                            <Shield size={12} className="text-indigo-400" />
                            <span>Head Admin Portal</span>
                        </div>
                    </div>
                </DialogHeader>

                {/* Form Body */}
                <form
                    onSubmit={handleSubmit}
                    className="px-6 py-6 bg-slate-50/60 dark:bg-slate-950/60"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                        {/* First Name */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="first_name"
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider ml-0.5"
                            >
                                First Name{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="relative group">
                                <User
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors pointer-events-none"
                                />
                                <Input
                                    id="first_name"
                                    autoComplete="given-name"
                                    value={data.first_name}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'first_name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Juan"
                                    className={cn(
                                        'h-10 pl-9.5 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 transition-all rounded-lg',
                                        errors.first_name &&
                                            'border-rose-500 dark:border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/20',
                                    )}
                                />
                            </div>
                            <AnimatePresence>
                                {errors.first_name && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        {errors.first_name}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Last Name */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="last_name"
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider ml-0.5"
                            >
                                Last Name{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="relative group">
                                <User
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors pointer-events-none"
                                />
                                <Input
                                    id="last_name"
                                    autoComplete="family-name"
                                    value={data.last_name}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'last_name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Dela Cruz"
                                    className={cn(
                                        'h-10 pl-9.5 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 transition-all rounded-lg',
                                        errors.last_name &&
                                            'border-rose-500 dark:border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/20',
                                    )}
                                />
                            </div>
                            <AnimatePresence>
                                {errors.last_name && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        {errors.last_name}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Username */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="username"
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider ml-0.5"
                            >
                                Username{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="relative group">
                                <AtSign
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors pointer-events-none"
                                />
                                <Input
                                    id="username"
                                    value={data.username}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'username',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="juan_delacruz"
                                    className={cn(
                                        'h-10 pl-9.5 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 transition-all rounded-lg',
                                        errors.username &&
                                            'border-rose-500 dark:border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/20',
                                    )}
                                />
                            </div>
                            <AnimatePresence>
                                {errors.username && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        {errors.username}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Email */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="email"
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider ml-0.5"
                            >
                                Email Address{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="relative group">
                                <Mail
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors pointer-events-none"
                                />
                                <Input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'email',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="juan.delacruz@meedo.gov"
                                    className={cn(
                                        'h-10 pl-9.5 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 transition-all rounded-lg',
                                        errors.email &&
                                            'border-rose-500 dark:border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/20',
                                    )}
                                />
                            </div>
                            <AnimatePresence>
                                {errors.email && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        {errors.email}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Role */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="role"
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider ml-0.5"
                            >
                                Role <span className="text-rose-500">*</span>
                            </Label>
                            <select
                                id="role"
                                value={data.role}
                                onChange={(e) =>
                                    handleFieldChange('role', e.target.value)
                                }
                                className={cn(
                                    'h-10 w-full text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-lg px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all',
                                    errors.role &&
                                        'border-rose-500 dark:border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/20',
                                    !data.role && 'text-slate-400 dark:text-slate-500',
                                )}
                            >
                                <option value="" disabled>
                                    Select a role...
                                </option>
                                <option value="market_supervisor">
                                    Market Supervisor
                                </option>
                                <option value="revenue_clerk_collector">
                                    RCC (Revenue Clerk Collector)
                                </option>
                            </select>
                            <AnimatePresence>
                                {errors.role && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        {errors.role}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Contact Number */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="contact_number"
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider ml-0.5"
                            >
                                Contact Number
                            </Label>
                            <div className="relative group">
                                <Phone
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors pointer-events-none"
                                />
                                <Input
                                    id="contact_number"
                                    type="tel"
                                    autoComplete="tel"
                                    maxLength={13}
                                    value={data.contact_number}
                                    onChange={(e) => {
                                        let val = e.target.value.replace(
                                            /\D/g,
                                            '',
                                        );
                                        if (val.length > 11)
                                            val = val.slice(0, 11);

                                        // Formatting as 09XX-XXX-XXXX
                                        let formatted = val;
                                        if (val.length > 7) {
                                            formatted = `${val.slice(0, 4)}-${val.slice(4, 7)}-${val.slice(7)}`;
                                        } else if (val.length > 4) {
                                            formatted = `${val.slice(0, 4)}-${val.slice(4)}`;
                                        }

                                        handleFieldChange(
                                            'contact_number',
                                            formatted,
                                        );
                                    }}
                                    placeholder="0912-345-6789"
                                    className={cn(
                                        'h-10 pl-9.5 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 transition-all rounded-lg',
                                        errors.contact_number &&
                                            'border-rose-500 dark:border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/20',
                                    )}
                                />
                            </div>
                            <AnimatePresence>
                                {errors.contact_number ? (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        {errors.contact_number}
                                    </motion.p>
                                ) : (
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 ml-1">
                                        PH format (e.g. 0912-345-6789, max 11
                                        digits)
                                    </p>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="password"
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider ml-0.5"
                            >
                                Password{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="relative group">
                                <Lock
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors pointer-events-none"
                                />
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => {
                                        handleFieldChange(
                                            'password',
                                            e.target.value,
                                        );
                                        if (errors.password_confirmation) {
                                            clearErrors('password_confirmation');
                                        }
                                    }}
                                    placeholder="•••••••••"
                                    className={cn(
                                        'h-10 pl-9.5 pr-9 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 transition-all rounded-lg',
                                        errors.password &&
                                            'border-rose-500 dark:border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/20',
                                    )}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                                >
                                    {showPassword ? (
                                        <EyeOff size={15} />
                                    ) : (
                                        <Eye size={15} />
                                    )}
                                </button>
                            </div>

                            {/* Password Strength Indicator */}
                            {data.password && (
                                <div className="space-y-1 mt-1.5 px-0.5">
                                    {(() => {
                                        let score = 0;
                                        if (data.password.length >= 8) score++;
                                        if (/[A-Z]/.test(data.password))
                                            score++;
                                        if (/[0-9]/.test(data.password))
                                            score++;
                                        if (/[^A-Za-z0-9]/.test(data.password))
                                            score++;

                                        const labels = [
                                            'Weak',
                                            'Fair',
                                            'Good',
                                            'Strong',
                                        ];
                                        const colorClasses = [
                                            'bg-rose-500 text-rose-500',
                                            'bg-amber-500 text-amber-500',
                                            'bg-blue-500 text-blue-500',
                                            'bg-emerald-500 text-emerald-500',
                                        ];

                                        const currentScore = Math.max(
                                            0,
                                            Math.min(score - 1, 3),
                                        );

                                        return (
                                            <>
                                                <div className="flex items-center justify-between text-[10px] font-semibold">
                                                    <span className="text-slate-400 dark:text-slate-500">
                                                         Strength:
                                                    </span>
                                                    <span
                                                        className={
                                                            colorClasses[
                                                                currentScore
                                                            ].split(' ')[1]
                                                        }
                                                    >
                                                        {labels[currentScore]}
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                                                    {[0, 1, 2, 3].map(
                                                        (step) => (
                                                            <div
                                                                key={step}
                                                                className={cn(
                                                                    'h-full rounded-full transition-all duration-300',
                                                                    step <=
                                                                        currentScore
                                                                        ? colorClasses[
                                                                              currentScore
                                                                          ].split(
                                                                              ' ',
                                                                          )[0]
                                                                        : 'bg-slate-200 dark:bg-slate-800',
                                                                )}
                                                            />
                                                        ),
                                                    )}
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            )}

                            <AnimatePresence>
                                {errors.password && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        {errors.password}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="password_confirmation"
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider ml-0.5"
                            >
                                Confirm Password{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="relative group">
                                <Lock
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors pointer-events-none"
                                />
                                <Input
                                    id="password_confirmation"
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password_confirmation}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="•••••••••"
                                    className={cn(
                                        'h-10 pl-9.5 pr-9 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 transition-all rounded-lg',
                                        (errors.password_confirmation ||
                                            (data.password_confirmation &&
                                                data.password !==
                                                    data.password_confirmation)) &&
                                            'border-rose-500 dark:border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/20',
                                    )}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                                >
                                    {showPassword ? (
                                        <EyeOff size={15} />
                                    ) : (
                                        <Eye size={15} />
                                    )}
                                </button>
                            </div>
                            <AnimatePresence>
                                {errors.password_confirmation ? (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        {errors.password_confirmation}
                                    </motion.p>
                                ) : data.password_confirmation &&
                                  data.password !==
                                      data.password_confirmation ? (
                                    <motion.p
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[11px] text-rose-500 font-medium ml-1"
                                    >
                                        Passwords do not match.
                                    </motion.p>
                                ) : null}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Action Footer */}
                    <DialogFooter className="mt-8 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 gap-3 flex items-center justify-end">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={handleClose}
                            disabled={processing}
                            className="h-9 px-4 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 rounded-lg transition-all"
                        >
                            Cancel
                        </Button>
                        <motion.div
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-9 px-5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-xs shadow-md shadow-indigo-500/20 dark:shadow-indigo-900/30 rounded-lg transition-all flex items-center gap-2"
                            >
                                {processing ? (
                                    <>
                                        <Loader2
                                            size={14}
                                            className="animate-spin"
                                        />
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <UserPlus size={14} />
                                        <span>Create Account</span>
                                    </>
                                )}
                            </Button>
                        </motion.div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
