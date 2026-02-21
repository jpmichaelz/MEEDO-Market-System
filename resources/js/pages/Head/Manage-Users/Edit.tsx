import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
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
    { value: 'vendor', label: 'Vendor' },
    { value: 'market_supervisor', label: 'Market Supervisor' },
    { value: 'accountant_officer', label: 'Revenue Collector' },
];

export function EditUserModal({
    open,
    onOpenChange,
    user,
}: EditUserModalProps) {
    const { data, setData, put, processing, errors, reset } = useForm({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        email: user?.email || '',
        contact_number: user?.contact_number || '',
        role: user?.role || '',
        password: '',
        password_confirmation: '',
    });

    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setSubmitted(true);

        put(`/head/users/${user.user_id}`, {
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
            <DialogContent className="sm:max-w-[500px] md:max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="text-xl">Edit User</DialogTitle>
                    <DialogDescription>
                        Update the user information. Click save when you're
                        done.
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

                        {/* Role */}
                        <div className="grid gap-2">
                            <Label htmlFor="role">Role</Label>
                            <select
                                id="role"
                                value={data.role}
                                onChange={(e) =>
                                    setData('role', e.target.value)
                                }
                                className={cn(
                                    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                                    submitted &&
                                        errors.role &&
                                        'border-red-500 focus-visible:ring-red-500',
                                )}
                            >
                                {ROLE_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            {submitted && errors.role && (
                                <p className="text-sm text-red-600">
                                    {errors.role}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="grid gap-2">
                            <Label htmlFor="password">
                                New Password (leave empty to keep current)
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                placeholder="Enter new password"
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
                                Confirm New Password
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
                                placeholder="Confirm new password"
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
                            {processing ? 'Updating...' : 'Update User'}
                        </Button>
                    </DialogFooter>
                </form>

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
