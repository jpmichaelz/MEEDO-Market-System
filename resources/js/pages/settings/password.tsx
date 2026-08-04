import { Transition } from '@headlessui/react';
import { Form, Head } from '@inertiajs/react';
import { useRef } from 'react';
import PasswordController from '@/actions/App/Http/Controllers/Settings/PasswordController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { edit } from '@/routes/user-password';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Password settings',
        href: edit().url,
    },
];

function Password() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Password settings" />

            <h1 className="sr-only">Password Settings</h1>

            <div className="p-2 sm:p-3 lg:p-4 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px]">
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-sm dark:shadow-2xl overflow-hidden p-4 sm:p-6 transition-colors duration-300">
                        <SettingsLayout>
                            <div className="space-y-6">
                                <Heading
                                    variant="small"
                                    title="Update password"
                                    description="Ensure your account is using a long, random password to stay secure"
                                />

                                <Form
                                    {...PasswordController.update.form()}
                                    options={{
                                        preserveScroll: true,
                                    }}
                                    resetOnError={[
                                        'password',
                                        'password_confirmation',
                                        'current_password',
                                    ]}
                                    resetOnSuccess
                                    onError={(errors) => {
                                        if (errors.password) {
                                            passwordInput.current?.focus();
                                        }

                                        if (errors.current_password) {
                                            currentPasswordInput.current?.focus();
                                        }
                                    }}
                                    className="space-y-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-4"
                                >
                                    {({ errors, processing, recentlySuccessful }) => (
                                        <>
                                            <div className="grid gap-2">
                                                <Label htmlFor="current_password">
                                                    Current password
                                                </Label>

                                                <Input
                                                    id="current_password"
                                                    ref={currentPasswordInput}
                                                    name="current_password"
                                                    type="password"
                                                    className="mt-1 block w-full"
                                                    autoComplete="current-password"
                                                    placeholder="Current password"
                                                />

                                                <InputError
                                                    message={errors.current_password}
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="password">
                                                    New password
                                                </Label>

                                                <Input
                                                    id="password"
                                                    ref={passwordInput}
                                                    name="password"
                                                    type="password"
                                                    className="mt-1 block w-full"
                                                    autoComplete="new-password"
                                                    placeholder="New password"
                                                />

                                                <InputError message={errors.password} />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="password_confirmation">
                                                    Confirm password
                                                </Label>

                                                <Input
                                                    id="password_confirmation"
                                                    name="password_confirmation"
                                                    type="password"
                                                    className="mt-1 block w-full"
                                                    autoComplete="new-password"
                                                    placeholder="Confirm password"
                                                />

                                                <InputError
                                                    message={errors.password_confirmation}
                                                />
                                            </div>

                                            <div className="flex items-center gap-4 pt-2">
                                                <Button
                                                    disabled={processing}
                                                    data-test="update-password-button"
                                                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs transition-all h-9 px-4 text-xs"
                                                >
                                                    Update Password
                                                </Button>

                                                <Transition
                                                    show={recentlySuccessful}
                                                    enter="transition ease-in-out"
                                                    enterFrom="opacity-0"
                                                    leave="transition ease-in-out"
                                                    leaveTo="opacity-0"
                                                >
                                                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                        Password updated successfully
                                                    </p>
                                                </Transition>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            </div>
                        </SettingsLayout>
                    </div>
                </div>
            </div>
        </>
    );
}

Password.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default Password;

