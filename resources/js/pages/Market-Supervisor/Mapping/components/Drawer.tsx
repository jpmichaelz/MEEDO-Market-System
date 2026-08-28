import React, { useEffect, useState } from 'react';

interface DrawerProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
}

export default function Drawer({ isOpen, onClose, children }: DrawerProps) {
    // Cache children so content stays visible during the slide-out exit animation
    const [cachedChildren, setCachedChildren] = useState<React.ReactNode>(children);

    useEffect(() => {
        if (isOpen && children) {
            setCachedChildren(children);
        }
    }, [isOpen, children]);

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
            {/* Overlay Backdrop */}
            <div
                className={`fixed inset-0 bg-slate-950/40 z-[9998] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
                    isOpen
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Slide-over Drawer Panel */}
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Stall Details"
                className={`
                    fixed z-[9999] bg-white dark:bg-gray-800 shadow-2xl
                    transition-transform duration-300 ease-out
                    transform-gpu motion-reduce:transition-none
                    w-full sm:w-[400px] md:w-[450px]
                    max-h-full
                    flex flex-col
                    bottom-0 right-0
                    sm:top-0 sm:bottom-0
                    rounded-t-2xl sm:rounded-t-none sm:rounded-l-2xl
                    will-change-transform
                    ${isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'}
                `}
            >
                {isOpen ? children : cachedChildren}
            </div>
        </>
    );
}
