import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Form } from '@inertiajs/react';
import { AlertTriangle, Eye, EyeOff, Lock, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="space-y-4 sm:space-y-6">
            <Heading
                variant="small"
                title="Delete Account"
                description="Permanently delete your MEEDO account and all associated access"
            />
            <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 sm:p-5 dark:border-red-900/40 dark:bg-red-950/20">
                <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-red-100 p-2 text-red-600 dark:bg-red-900/40 dark:text-red-400 shrink-0">
                        <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-red-900 dark:text-red-200">
                            Danger Zone
                        </p>
                        <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 leading-relaxed">
                            Once you delete your account, your access
                            credentials and session data will be permanently
                            removed. This action cannot be reversed.
                        </p>
                    </div>
                </div>

                <div className="mt-4 pt-3 border-t border-red-200/60 dark:border-red-900/30 flex justify-end">
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button
                                variant="destructive"
                                className="h-10 sm:h-9 text-xs sm:text-sm font-semibold gap-1.5 shadow-xs cursor-pointer min-h-[40px]"
                                data-test="delete-user-button"
                            >
                                <Trash2 className="h-4 w-4" />
                                <span>Delete Account</span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader className="space-y-2">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
                                    <AlertTriangle className="h-6 w-6" />
                                </div>
                                <DialogTitle className="text-center text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Permanently Delete Account?
                                </DialogTitle>
                                <DialogDescription className="text-center text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                    This action is{' '}
                                    <span className="font-semibold text-red-600 dark:text-red-400">
                                        permanent and irreversible
                                    </span>
                                    . You will be logged out immediately. Please
                                    enter your password to confirm.
                                </DialogDescription>
                            </DialogHeader>

                            <Form
                                {...ProfileController.destroy.form()}
                                options={{
                                    preserveScroll: true,
                                }}
                                onError={() => passwordInput.current?.focus()}
                                onSuccess={() => setIsOpen(false)}
                                resetOnSuccess
                                className="space-y-4 pt-2"
                            >
                                {({
                                    resetAndClearErrors,
                                    processing,
                                    errors,
                                }) => (
                                    <>
                                        <div className="space-y-1.5">
                                            <Label
                                                htmlFor="password"
                                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Confirm Password{' '}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </Label>

                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-slate-200 dark:border-slate-700 pointer-events-none">
                                                    <Lock className="h-4 w-4 text-slate-400" />
                                                </span>
                                                <Input
                                                    id="password"
                                                    type={
                                                        showPassword
                                                            ? 'text'
                                                            : 'password'
                                                    }
                                                    name="password"
                                                    ref={passwordInput}
                                                    placeholder="Enter your current password"
                                                    autoComplete="current-password"
                                                    required
                                                    className="h-10 sm:h-9.5 text-base sm:text-sm pl-10 pr-10 min-h-[42px] border-slate-300 focus:border-red-500 focus:ring-red-500"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword(
                                                            !showPassword,
                                                        )
                                                    }
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded transition-colors"
                                                    aria-label={
                                                        showPassword
                                                            ? 'Hide password'
                                                            : 'Show password'
                                                    }
                                                    tabIndex={-1}
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="h-4 w-4" />
                                                    ) : (
                                                        <Eye className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>

                                            <InputError
                                                message={errors.password}
                                            />
                                        </div>

                                        <DialogFooter className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-2">
                                            <DialogClose asChild>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    disabled={processing}
                                                    onClick={() => {
                                                        setShowPassword(false);
                                                        resetAndClearErrors();
                                                    }}
                                                    className="h-10 sm:h-9.5 min-h-[42px] text-xs sm:text-sm font-semibold cursor-pointer border-slate-300 dark:border-slate-700"
                                                >
                                                    Cancel
                                                </Button>
                                            </DialogClose>

                                            <Button
                                                variant="destructive"
                                                type="submit"
                                                disabled={processing}
                                                className="h-10 sm:h-9.5 min-h-[42px] text-xs sm:text-sm font-semibold gap-1.5 shadow-xs cursor-pointer bg-red-600 hover:bg-red-700 text-white"
                                                data-test="confirm-delete-user-button"
                                            >
                                                {processing ? (
                                                    <>
                                                        <Spinner className="h-4 w-4" />
                                                        <span>Deleting...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Trash2 className="h-4 w-4" />
                                                        <span>
                                                            Delete Account
                                                        </span>
                                                    </>
                                                )}
                                            </Button>
                                        </DialogFooter>
                                    </>
                                )}
                            </Form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
        </div>
    );
}
