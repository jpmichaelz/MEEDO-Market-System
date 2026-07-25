import { Button } from '@headlessui/react';
import { Download, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{
        outcome: 'accepted' | 'dismissed';
        platform: string;
    }>;
    prompt(): Promise<void>;
}

interface InstallShortcutButtonProps {
    className?: string;
}

export default function InstallShortcutButton({
    className,
}: InstallShortcutButtonProps) {
    const [visible, setVisible] = useState(false);
    const [isDevMode, setIsDevMode] = useState(false);
    const [deferredPrompt, setDeferredPrompt] =
        useState<BeforeInstallPromptEvent | null>(null);

    // Check if device is mobile
    const isMobileDevice = () => {
        return (
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                navigator.userAgent,
            ) || window.innerWidth <= 768
        );
    };

    useEffect(() => {
        // Hide if already running in standalone PWA mode
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            (navigator as unknown as { standalone?: boolean }).standalone === true;

        if (isStandalone) {
            setVisible(false);
            return;
        }

        // Always show button immediately for testing in development mode
        if (process.env.NODE_ENV === 'development') {
            setIsDevMode(true);
            setVisible(true);
        }

        // Listen for PWA install prompt in production
        const handleInstallPrompt = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
            setVisible(true);
        };

        window.addEventListener('beforeinstallprompt', handleInstallPrompt);
        return () =>
            window.removeEventListener(
                'beforeinstallprompt',
                handleInstallPrompt,
            );
    }, []);

    const handleInstall = async () => {
        if (deferredPrompt) {
            // Real PWA install
            try {
                deferredPrompt.prompt();
                const choiceResult = await deferredPrompt.userChoice;

                if (choiceResult.outcome === 'accepted') {
                    Swal.fire({
                        title: 'Installation Successful!',
                        text: 'MEEDO Market System has been added to your home screen.',
                        icon: 'success',
                        confirmButtonColor: '#3b82f6',
                    });
                } else {
                    Swal.fire({
                        title: 'Installation Cancelled',
                        text: 'You can install the app later from your browser menu.',
                        icon: 'info',
                        confirmButtonColor: '#3b82f6',
                    });
                }
                setDeferredPrompt(null);
            } catch {
                Swal.fire({
                    title: 'Installation Failed',
                    text: 'Something went wrong during installation. Please try again.',
                    icon: 'error',
                    confirmButtonColor: '#3b82f6',
                });
            }
        } else if (isDevMode) {
            // Dev mode - show confirmation modal
            const result = await Swal.fire({
                title: 'Install MEEDO Market System as an app?',
                text: 'This will add it to your home screen with offline capabilities.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Install',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#3b82f6',
                cancelButtonColor: '#6b7280',
            });

            if (result.isConfirmed) {
                setVisible(false);
                Swal.fire({
                    title: 'Installation Successful!',
                    text: 'MEEDO Market System has been added to your home screen.',
                    icon: 'success',
                    confirmButtonColor: '#3b82f6',
                });
            }
            return;
        }
        setVisible(false);
    };

    if (!visible || !isMobileDevice()) return null;

    const buttonStyles = isDevMode
        ? 'from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 focus:ring-indigo-500'
        : 'from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 focus:ring-blue-500';

    return (
        <Button
            onClick={handleInstall}
            className={`
                inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg 
                bg-gradient-to-r ${buttonStyles} 
                font-medium text-white shadow-sm transition-all duration-300 
                hover:shadow-md hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-offset-2 
                cursor-pointer active:scale-95 touch-manipulation
                ${className}
            `}
        >
            <Download className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">
                {isDevMode ? 'Test Install' : 'Install App'}
            </span>
            <span className="inline sm:hidden">
                {isDevMode ? 'Test' : 'Install'}
            </span>
            <Smartphone className="h-4 w-4 flex-shrink-0" />
        </Button>
    );
}
