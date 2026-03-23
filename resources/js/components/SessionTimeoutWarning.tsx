import { AlertCircle, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface SessionTimeoutWarningProps {
    sessionLifetime?: number; // in minutes
    warningThreshold?: number; // minutes before expiry to show warning
}

export default function SessionTimeoutWarning({
    sessionLifetime = 120,
    warningThreshold = 10,
}: SessionTimeoutWarningProps) {
    const [timeRemaining, setTimeRemaining] = useState<number>(
        sessionLifetime * 60,
    ); // in seconds
    const [showWarning, setShowWarning] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Reset timer when component mounts or session refreshes
        const resetTimer = () => {
            setTimeRemaining(sessionLifetime * 60);
            setShowWarning(false);
        };

        // Check for session activity periodically
        const interval = setInterval(() => {
            setTimeRemaining((prev) => {
                const newTime = prev - 1;

                // Show warning when approaching timeout
                if (newTime <= warningThreshold * 60 && newTime > 0) {
                    setShowWarning(true);
                    setIsVisible(true);
                }

                // Hide warning if time is up
                if (newTime <= 0) {
                    setIsVisible(false);
                }

                return newTime;
            });
        }, 1000);

        // Listen for user activity to reset timer
        const handleActivity = () => {
            resetTimer();
        };

        window.addEventListener('mousemove', handleActivity);
        window.addEventListener('keypress', handleActivity);
        window.addEventListener('click', handleActivity);
        window.addEventListener('scroll', handleActivity);

        return () => {
            clearInterval(interval);
            window.removeEventListener('mousemove', handleActivity);
            window.removeEventListener('keypress', handleActivity);
            window.removeEventListener('click', handleActivity);
            window.removeEventListener('scroll', handleActivity);
        };
    }, [sessionLifetime, warningThreshold]);

    const formatTime = (seconds: number): string => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const refreshSession = () => {
        // Make a request to refresh the session
        fetch('/vendor/rental-application/debug', {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
            },
            credentials: 'same-origin',
        })
            .then(() => {
                setTimeRemaining(sessionLifetime * 60);
                setShowWarning(false);
            })
            .catch((error) => {
                console.error('Failed to refresh session:', error);
            });
    };

    if (!showWarning || timeRemaining <= 0) {
        return null;
    }

    return (
        <div
            className={`fixed top-20 right-4 z-50 transition-all duration-300 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}`}
        >
            <Alert className="bg-amber-50 border-amber-200 text-amber-800 max-w-sm">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">
                    <div className="space-y-2">
                        <p className="font-semibold">Session Expiring Soon</p>
                        <p>
                            Your session will expire in{' '}
                            <span className="font-mono font-bold">
                                {formatTime(timeRemaining)}
                            </span>
                        </p>
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={refreshSession}
                                className="text-amber-800 border-amber-300 hover:bg-amber-100"
                            >
                                <RefreshCw className="h-3 w-3 mr-1" />
                                Extend Session
                            </Button>
                        </div>
                    </div>
                </AlertDescription>
            </Alert>
        </div>
    );
}
