import { Transition } from '@headlessui/react';
import { Head, useForm, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { SharedData } from '@/types';

const breadcrumbs = [
    { title: 'Settings', href: '/settings' },
    { title: 'Profile', href: '/settings/profile' },
];

type ProfileProps = {
    status?: string;
    profileData?: {
        full_name?: string;
        first_name?: string;
        last_name?: string;
        email?: string;
        contact_number?: string;
        address?: string;
    };
};

function ProfileContent({
    profileData,
    auth,
}: {
    profileData?: ProfileProps['profileData'];
    auth: SharedData['auth'];
}) {
    const { data, setData, patch, processing, recentlySuccessful, errors } =
        useForm({
            first_name: profileData?.first_name || '',
            last_name: profileData?.last_name || '',
            email: profileData?.email || '',
            contact_number: profileData?.contact_number || '',
            username: auth.user.username || '',
        });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(ProfileController.update.url(), {
            preserveScroll: true,
        });
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-4"
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                    <Label
                        htmlFor="first_name"
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                        First Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="first_name"
                        required
                        autoComplete="given-name"
                        className="block w-full bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-medium text-slate-900 dark:text-white text-xs h-9"
                        value={data.first_name}
                        onChange={(e) => setData('first_name', e.target.value)}
                        placeholder="First Name"
                    />
                    <InputError className="mt-1" message={errors.first_name} />
                </div>

                <div className="grid gap-1.5">
                    <Label
                        htmlFor="last_name"
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                        Last Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="last_name"
                        required
                        autoComplete="family-name"
                        className="block w-full bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-medium text-slate-900 dark:text-white text-xs h-9"
                        value={data.last_name}
                        onChange={(e) => setData('last_name', e.target.value)}
                        placeholder="Last Name"
                    />
                    <InputError className="mt-1" message={errors.last_name} />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                    <Label
                        htmlFor="email"
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                        Email Address
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        className="block w-full bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-medium text-slate-900 dark:text-white text-xs h-9"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="Email address"
                    />
                    <InputError className="mt-1" message={errors.email} />
                </div>

                <div className="grid gap-1.5">
                    <Label
                        htmlFor="contact_number"
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                        Contact Number
                    </Label>
                    <Input
                        id="contact_number"
                        type="tel"
                        autoComplete="tel"
                        maxLength={11}
                        className="block w-full bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-medium text-slate-900 dark:text-white text-xs h-9"
                        value={data.contact_number}
                        onChange={(e) =>
                            setData('contact_number', e.target.value.replace(/\D/g, '').slice(0, 11))
                        }
                        placeholder="09123456789"
                    />
                    <InputError
                        className="mt-1"
                        message={errors.contact_number}
                    />
                </div>
            </div>

            <div className="grid gap-1.5">
                <Label
                    htmlFor="username"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                    Username
                </Label>
                <Input
                    id="username"
                    className="block w-full bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-medium text-slate-900 dark:text-white text-xs h-9"
                    value={data.username}
                    onChange={(e) => setData('username', e.target.value)}
                    required
                    autoComplete="username"
                    placeholder="Username"
                />
                <InputError className="mt-1" message={errors.username} />
            </div>

            <div className="flex items-center gap-3 pt-1">
                <Button
                    type="submit"
                    disabled={processing}
                    data-test="update-profile-button"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs transition-all h-8 px-3.5 text-xs cursor-pointer"
                >
                    Save Changes
                </Button>

                <Transition
                    show={recentlySuccessful}
                    enter="transition ease-in-out"
                    enterFrom="opacity-0"
                    leave="transition ease-in-out"
                    leaveTo="opacity-0"
                >
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        Saved successfully
                    </p>
                </Transition>
            </div>
        </form>
    );
}

function Profile({ status, profileData }: ProfileProps) {
    const { auth } = usePage<SharedData>().props;

    // Status is available for notifications but currently unused
    void status;

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile Settings</h1>

            <div className="p-2 sm:p-3 lg:p-4 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px]">
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-sm dark:shadow-2xl overflow-hidden p-4 sm:p-6 transition-colors duration-300">
                        <SettingsLayout>
                            <div className="space-y-6">
                                <Heading
                                    variant="small"
                                    title="Profile Information"
                                    description="View and update your personal and contact details"
                                />

                                {/* Compact Header Card */}
                                <div className="rounded-xl border border-blue-500/20 dark:border-blue-400/30 bg-blue-50/50 dark:bg-blue-950/20 p-4 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-sm">
                                            {(auth.user.username || 'U')
                                                .slice(0, 2)
                                                .toUpperCase()}
                                        </div>
                                        <div className="space-y-0.5 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                                    {profileData?.full_name ||
                                                        auth.user.username}
                                                </h2>
                                                <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/40 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50 capitalize">
                                                    {auth.user.role || 'User'}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {profileData?.email ||
                                                    'System Account'}{' '}
                                                • Active Profile
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <ProfileContent
                                    profileData={profileData}
                                    auth={auth}
                                />
                            </div>

                            <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                                <DeleteUser />
                            </div>
                        </SettingsLayout>
                    </div>
                </div>
            </div>
        </>
    );
}

Profile.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default Profile;
