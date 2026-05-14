import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useSidebarState } from '@/hooks/use-sidebar-state';
import type { SharedData } from '@/types';

type Props = {
    children: ReactNode;
    variant?: 'header' | 'sidebar';
    className?: string;
};

export function AppShell({ children, variant = 'header', className }: Props) {
    const isOpen = usePage<SharedData>().props.sidebarOpen;
    const { shouldCollapse } = useSidebarState();

    if (variant === 'header') {
        return (
            <div
                className={`flex min-h-screen w-full flex-col${className ? ` ${className}` : ''}`}
            >
                {children}
            </div>
        );
    }

    // Auto-collapse sidebar on Maps page or Vendor Stall Selection, otherwise use default state
    const defaultOpen = shouldCollapse ? false : isOpen;

    return (
        <SidebarProvider defaultOpen={defaultOpen}>{children}</SidebarProvider>
    );
}
