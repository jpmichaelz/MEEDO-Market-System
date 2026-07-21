import { Button } from '@/components/ui/button';
import SystemLogo from '@/pages/Landing-Page/SystemLogo';
import { login } from '@/routes';
import { router } from '@inertiajs/react';
import { CheckCircle2, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface PasswordResetSuccessProps {
    show: boolean;
}

export default function PasswordResetSuccess({
    show,
}: PasswordResetSuccessProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                router.visit(login());
            }, 5000); // 5 seconds delay before redirecting
            return () => clearTimeout(timer);
        }
    }, [show]);

    if (!show || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white animate-in fade-in duration-200">
            <div className="flex flex-col items-center gap-10 animate-in zoom-in-95 duration-300">
                {/* Logo */}
                <div className="relative z-10">
                    <SystemLogo />
                </div>

                {/* Success Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 max-w-md w-full mx-4">
                    <div className="flex flex-col items-center gap-6">
                        {/* Success Icon Container */}
                        <div className="flex items-center justify-center w-20 h-20 rounded-full bg-green-100 ring-4 ring-green-50">
                            <CheckCircle2 className="w-10 h-10 text-green-600" />
                        </div>

                        {/* Success Text Content */}
                        <div className="text-center space-y-3">
                            <h2 className="text-2xl font-bold text-slate-900">
                                Check Your Email
                            </h2>
                            <div className="flex items-center justify-center gap-2 text-sm text-slate-600">
                                <Mail className="w-4 h-4" />
                                <span>Reset link is on the way!</span>
                            </div>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                We've sent a password reset link to your email
                                address. Please check your inbox (and spam
                                folder, just in case!) and follow the
                                instructions to reset your password.
                            </p>
                        </div>

                        {/* Divider */}
                        <div className="w-full h-px bg-slate-200" />

                        {/* Return Button */}
                        <Button
                            onClick={() => router.visit(login())}
                            className="w-full"
                        >
                            Return to Login
                        </Button>

                        {/* Redirect Note */}
                        <p className="text-xs text-slate-400">
                            Redirecting you automatically in 5 seconds...
                        </p>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}
