// components/modals/CreateUserModal.tsx
import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useState } from 'react';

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
        email: '',
        contact_number: '',
        password: '',
        password_confirmation: '',
    });

    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);

        post('/head/users', {
            onSuccess: () => {
                reset();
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
        setSubmitted(false);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] md:max-w-3xl">
                <DialogHeader className="border-b border-gray-100 pb-4 bg-gradient-to-r from-blue-50 to-indigo-50 -mx-6 px-6">
                    <DialogTitle className="text-xl font-semibold text-gray-900">
                        Create New User
                    </DialogTitle>
                    <DialogDescription className="text-gray-600">
                        Enter user details below.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 py-6 max-w-3xl mx-auto w-full"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* First Name */}
                        <div className="grid gap-2">
                            <Label htmlFor="first_name">First Name</Label>
                            <Input
                                id="first_name"
                                value={data.first_name}
                                onChange={(e) =>
                                    setData('first_name', e.target.value)
                                }
                                placeholder="Juan"
                                className={cn(
                                    submitted &&
                                        errors.first_name &&
                                        'border-red-500 focus-visible:ring-red-500',
                                )}
                            />
                            {submitted && errors.first_name && (
                                <p className="text-sm text-red-600">
                                    {errors.first_name}
                                </p>
                            )}
                        </div>

                        {/* Last Name */}
                        <div className="grid gap-2">
                            <Label htmlFor="last_name">Last Name</Label>
                            <Input
                                id="last_name"
                                value={data.last_name}
                                onChange={(e) =>
                                    setData('last_name', e.target.value)
                                }
                                placeholder="Dela Cruz"
                                className={cn(
                                    submitted &&
                                        errors.last_name &&
                                        'border-red-500 focus-visible:ring-red-500',
                                )}
                            />
                            {submitted && errors.last_name && (
                                <p className="text-sm text-red-600">
                                    {errors.last_name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.target.value)
                                }
                                placeholder="juan@example.com"
                                className={cn(
                                    submitted &&
                                        errors.email &&
                                        'border-red-500 focus-visible:ring-red-500',
                                )}
                            />
                            {submitted && errors.email && (
                                <p className="text-sm text-red-600">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Contact Number */}
                        <div className="grid gap-2">
                            <Label htmlFor="contact_number">
                                Contact Number
                            </Label>
                            <Input
                                id="contact_number"
                                value={data.contact_number}
                                onChange={(e) =>
                                    setData('contact_number', e.target.value)
                                }
                                placeholder="09123456789"
                                className={cn(
                                    submitted &&
                                        errors.contact_number &&
                                        'border-red-500 focus-visible:ring-red-500',
                                )}
                            />
                            {submitted && errors.contact_number && (
                                <p className="text-sm text-red-600">
                                    {errors.contact_number}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                placeholder="•••••••••"
                                className={cn(
                                    submitted &&
                                        errors.password &&
                                        'border-red-500 focus-visible:ring-red-500',
                                )}
                            />
                            {submitted && errors.password && (
                                <p className="text-sm text-red-600">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">
                                Confirm Password
                            </Label>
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
                                className={cn(
                                    submitted &&
                                        errors.password_confirmation &&
                                        'border-red-500 focus-visible:ring-red-500',
                                )}
                            />
                            {submitted && errors.password_confirmation && (
                                <p className="text-sm text-red-600">
                                    {errors.password_confirmation}
                                </p>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="gap-4 pt-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={processing}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-full sm:w-auto"
                        >
                            {processing ? 'Creating...' : 'Create User'}
                        </Button>
                    </DialogFooter>
                </form>

                {/* Optional close button in top-right */}
                <button
                    onClick={handleClose}
                    className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
                >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                </button>
            </DialogContent>
        </Dialog>
    );
}
