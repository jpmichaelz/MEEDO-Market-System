import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { edit as editAppearance } from '@/routes/appearance';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Appearance settings',
        href: editAppearance().url,
    },
];

function Appearance() {
    return (
        <>
            <Head title="Appearance settings" />

            <h1 className="sr-only">Appearance Settings</h1>

            <div className="p-2 sm:p-3 lg:p-4 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px]">
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-sm dark:shadow-2xl overflow-hidden p-4 sm:p-6 transition-colors duration-300">
                        <SettingsLayout>
                            <div className="space-y-6">
                                <Heading
                                    variant="small"
                                    title="Appearance settings"
                                    description="Update your account's appearance settings"
                                />
                                <AppearanceTabs />
                            </div>
                        </SettingsLayout>
                    </div>
                </div>
            </div>
        </>
    );
}

Appearance.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default Appearance;

