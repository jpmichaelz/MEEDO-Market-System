import React, { useEffect } from 'react';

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
    useEffect(() => {
        console.log('VendorDrawer useEffect, isOpen:', isOpen);

        if (isOpen) {
            document.body.style.setProperty('overflow', 'hidden', 'important');
            document.documentElement.style.setProperty(
                'overflow',
                'hidden',
                'important',
            );
        } else {
            document.body.style.removeProperty('overflow');
            document.documentElement.style.removeProperty('overflow');
        }

        return () => {
            document.body.style.removeProperty('overflow');
            document.documentElement.style.removeProperty('overflow');
        };
    }, [isOpen]);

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
                className={`fixed inset-0 bg-black/50 z-[9998] transition-opacity duration-300 ${
                    isOpen
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Drawer */}
            <div
                className={`
                fixed z-[9999] bg-white dark:bg-gray-800 shadow-2xl
                transition-transform duration-400 ease-out
                transform-gpu
                w-full sm:w-[400px] md:w-[450px]
                max-h-full
                flex flex-col
                bottom-0 right-0
                sm:top-0 sm:bottom-0
                rounded-t-2xl sm:rounded-t-none sm:rounded-l-2xl
                will-change-transform
                ${isOpen ? 'translate-x-0' : 'translate-x-full'}
            `}
                style={{
                    transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
                    transition:
                        'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                }}
            >
                {children}
            </div>
        </>
    );
}
