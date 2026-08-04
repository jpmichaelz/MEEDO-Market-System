import { Form, Head } from '@inertiajs/react';
import { ShieldBan, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { disable, enable, show } from '@/routes/two-factor';
import type { BreadcrumbItem } from '@/types';

type Props = {
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Two-Factor Authentication',
        href: show.url(),
    },
];

function TwoFactor({
    requiresConfirmation = false,
    twoFactorEnabled = false,
}: Props) {
    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState<boolean>(false);

    return (
        <>
            <Head title="Two-Factor Authentication" />

            <h1 className="sr-only">Two-Factor Authentication Settings</h1>

            <div className="p-2 sm:p-3 lg:p-4 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px]">
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-sm dark:shadow-2xl overflow-hidden p-4 sm:p-6 transition-colors duration-300">
                        <SettingsLayout>
                            <div className="space-y-6">
                                <Heading
                                    variant="small"
                                    title="Two-Factor Authentication"
                                    description="Manage your two-factor authentication settings"
                                />
                                {twoFactorEnabled ? (
                                    <div className="flex flex-col items-start justify-start space-y-4">
                                        <div className="w-full rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-emerald-900 dark:text-emerald-300 flex items-start gap-3">
                                            <ShieldCheck className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm">Two-Factor Authentication Enabled</span>
                                                    <Badge className="bg-emerald-600 text-white text-[10px] px-2 py-0">Active</Badge>
                                                </div>
                                                <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
                                                    Your account is secured with 2FA. You will be prompted for a secure 6-digit pin during login from your authenticator app.
                                                </p>
                                            </div>
                                        </div>

                                        <TwoFactorRecoveryCodes
                                            recoveryCodesList={recoveryCodesList}
                                            fetchRecoveryCodes={fetchRecoveryCodes}
                                            errors={errors}
                                        />

                                        <div className="relative inline pt-2">
                                            <Form {...disable.form()}>
                                                {({ processing }) => (
                                                    <Button
                                                        variant="destructive"
                                                        type="submit"
                                                        disabled={processing}
                                                        className="text-xs h-9 px-4 font-semibold gap-2"
                                                    >
                                                        <ShieldBan className="size-4" /> Disable 2FA
                                                    </Button>
                                                )}
                                            </Form>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-start justify-start space-y-4">
                                        <div className="w-full rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-amber-900 dark:text-amber-300 flex items-start gap-3">
                                            <ShieldBan className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm">Two-Factor Authentication Disabled</span>
                                                    <Badge variant="outline" className="border-amber-400 text-amber-700 dark:text-amber-400 text-[10px] px-2 py-0">Recommended</Badge>
                                                </div>
                                                <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                                                    Enable 2FA to add an extra layer of security. You will need a TOTP authenticator app like Google Authenticator or Authy.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="pt-2">
                                            {hasSetupData ? (
                                                <Button
                                                    onClick={() => setShowSetupModal(true)}
                                                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs transition-all text-xs h-9 px-4 gap-2"
                                                >
                                                    <ShieldCheck className="size-4" />
                                                    Continue Setup
                                                </Button>
                                            ) : (
                                                <Form
                                                    {...enable.form()}
                                                    onSuccess={() =>
                                                        setShowSetupModal(true)
                                                    }
                                                >
                                                    {({ processing }) => (
                                                        <Button
                                                            type="submit"
                                                            disabled={processing}
                                                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs transition-all text-xs h-9 px-4 gap-2"
                                                        >
                                                            <ShieldCheck className="size-4" />
                                                            Enable 2FA
                                                        </Button>
                                                    )}
                                                </Form>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <TwoFactorSetupModal
                                    isOpen={showSetupModal}
                                    onClose={() => setShowSetupModal(false)}
                                    requiresConfirmation={requiresConfirmation}
                                    twoFactorEnabled={twoFactorEnabled}
                                    qrCodeSvg={qrCodeSvg}
                                    manualSetupKey={manualSetupKey}
                                    clearSetupData={clearSetupData}
                                    fetchSetupData={fetchSetupData}
                                    errors={errors}
                                />
                            </div>
                        </SettingsLayout>
                    </div>
                </div>
            </div>
        </>
    );
}

TwoFactor.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default TwoFactor;

