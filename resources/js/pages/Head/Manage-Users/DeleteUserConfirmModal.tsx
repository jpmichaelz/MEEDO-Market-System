import { motion } from 'framer-motion';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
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
import type { User } from './types';

interface DeleteUserConfirmModalProps {
    isOpen: boolean;
    user: User | null;
    onClose: () => void;
    onSuccess: (userId: number) => void;
}

export function DeleteUserConfirmModal({
    isOpen,
    user,
    onClose,
    onSuccess,
}: DeleteUserConfirmModalProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    if (!user) return null;

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const response = await fetch(`/head/users/${user.user_id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN':
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]'
                            ) as HTMLMetaElement
                        )?.content || '',
                    Accept: 'application/json',
                },
            });

            if (response.ok) {
                toast.success('User Deleted Successfully', {
                    description: `${user.first_name} ${user.last_name} has been deleted.`,
                });
                onSuccess(user.user_id);
                onClose();
            } else {
                toast.error('Failed to Delete User', {
                    description: 'An error occurred while deleting the user. Please try again.',
                });
            }
        } catch (err) {
            console.error('Failed to delete user:', err);
            toast.error('Failed to Delete User', {
                description: 'A network error occurred. Please try again.',
            });
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && !isDeleting && onClose()}>
            <DialogContent className="sm:max-w-[430px] p-0 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl bg-white dark:bg-slate-950">
                {/* Top Subtle Red Accent Line */}
                <div className="h-1 w-full bg-gradient-to-r from-rose-500 via-red-500 to-rose-600" />

                <div className="p-6 space-y-5">
                    {/* Header with icon badge */}
                    <div className="flex items-start gap-3.5">
                        <div className="p-2.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200/60 dark:border-rose-900/40 rounded-xl text-rose-600 dark:text-rose-400 shrink-0">
                            <AlertTriangle size={20} />
                        </div>
                        <div className="space-y-1">
                            <DialogTitle className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                Delete User Account
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                                This will permanently remove the account and revoke access to the system.
                            </DialogDescription>
                        </div>
                    </div>

                    {/* User Summary Card */}
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 rounded-xl flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {user.first_name} {user.last_name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                                {user.email}
                            </p>
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 shrink-0">
                            ID #{user.user_id}
                        </span>
                    </div>

                    {/* Action Buttons */}
                    <DialogFooter className="pt-1 gap-2.5 flex items-center justify-end">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onClose}
                            disabled={isDeleting}
                            className="h-9 px-4 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-all"
                        >
                            Cancel
                        </Button>
                        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                            <Button
                                type="button"
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="h-9 px-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-sm shadow-rose-500/20 rounded-lg transition-all flex items-center gap-2"
                            >
                                {isDeleting ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" />
                                        <span>Deleting...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={14} />
                                        <span>Delete Account</span>
                                    </>
                                )}
                            </Button>
                        </motion.div>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
