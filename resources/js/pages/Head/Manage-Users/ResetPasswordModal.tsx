import { useForm } from '@inertiajs/react';
import { KeyRound, Lock } from 'lucide-react';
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

interface ResetPasswordModalProps {
    isOpen: boolean;
    user: User | null;
    onClose: () => void;
}

export function ResetPasswordModal({
    isOpen,
    user,
    onClose,
}: ResetPasswordModalProps) {
    const { data, setData, put, processing, errors, reset } = useForm({
        password: '',
        password_confirmation: '',
    });

    if (!user) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        put(`/head/users/${user.user_id}/reset-password`, {
            onSuccess: () => {
                toast.success('Password Reset Successfully', {
                    description: `Password for ${user.first_name} ${user.last_name} has been updated.`,
                });
                reset();
                onClose();
            },
            onError: () => {
                toast.error('Password Reset Failed', {
                    description: 'Please check your inputs and try again.',
                });
            },
        });
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="sm:max-w-[440px] p-0 overflow-hidden border-none shadow-2xl">
                <DialogHeader className="relative px-6 py-4 text-left bg-slate-900 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-amber-500/20 rounded-lg border border-amber-400/20">
                            <KeyRound size={18} className="text-amber-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-bold text-white">
                                Reset Password
                            </DialogTitle>
                            <DialogDescription className="text-slate-400 text-xs mt-0.5">
                                Set a new password for{' '}
                                <span className="text-amber-300 font-semibold">
                                    {user.first_name} {user.last_name}
                                </span>
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="px-6 py-5 bg-white dark:bg-slate-950 space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="new-password" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            New Password
                        </Label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                id="new-password"
                                type="password"
                                placeholder="Enter new password"
                                className="pl-9 h-9 text-xs"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                required
                            />
                        </div>
                        {errors.password && (
                            <p className="text-[11px] text-rose-500 font-medium">{errors.password}</p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="confirm-new-password" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Confirm New Password
                        </Label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                id="confirm-new-password"
                                type="password"
                                placeholder="Confirm new password"
                                className="pl-9 h-9 text-xs"
                                value={data.password_confirmation}
                                onChange={(e) =>
                                    setData('password_confirmation', e.target.value)
                                }
                                required
                            />
                        </div>
                        {errors.password_confirmation && (
                            <p className="text-[11px] text-rose-500 font-medium">
                                {errors.password_confirmation}
                            </p>
                        )}
                    </div>

                    <DialogFooter className="pt-2 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            className="h-8 text-xs font-semibold"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-8 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white"
                        >
                            {processing ? 'Saving...' : 'Save New Password'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
