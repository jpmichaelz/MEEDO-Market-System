import React, { useEffect } from 'react';

import { useScrollbarCompensation } from '@/hooks/use-scrollbar-compensation';

interface VendorDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
}

export default function VendorDrawer({
    isOpen,
    onClose,
    children,
}: VendorDrawerProps) {
    // Use proper scrollbar compensation instead of manual overflow handling
    useScrollbarCompensation(isOpen);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    return (
        <>
            {/* Overlay */}
            <div
                className={`fixed inset-0 bg-black/60 backdrop-blur-xs z-[9998] transition-opacity duration-300 ${
                    isOpen
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Drawer Container */}
            <div
                className={`
                    fixed z-[9999] bg-white dark:bg-gray-900 shadow-2xl
                    transition-transform duration-300 ease-out transform-gpu
                    flex flex-col overflow-hidden
                    inset-x-0 bottom-0 max-h-[88vh] rounded-t-3xl border-t border-gray-200 dark:border-gray-800
                    sm:inset-x-auto sm:top-0 sm:bottom-0 sm:right-0 sm:left-auto sm:w-[420px] md:w-[450px] sm:max-h-full sm:rounded-t-none sm:rounded-l-2xl sm:border-t-0 sm:border-l
                    will-change-transform
                    ${
                        isOpen
                            ? 'translate-y-0 sm:translate-y-0 sm:translate-x-0'
                            : 'translate-y-full sm:translate-y-0 sm:translate-x-full'
                    }
                `}
            >
                {/* Mobile Bottom Sheet Pull Bar */}
                <div className="w-12 h-1 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto my-2.5 shrink-0 sm:hidden" />

                {children}
            </div>
        </>
    );
}
