import { SidebarProvider } from '@/components/ui/sidebar';
import { useSidebarState } from '@/hooks/use-sidebar-state';
import type { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

type Props = {
    children: ReactNode;
    variant?: 'header' | 'sidebar';
};

export function AppShell({ children, variant = 'header' }: Props) {
    const isOpen = usePage<SharedData>().props.sidebarOpen;
    const { shouldCollapse } = useSidebarState();

    // Debug logging - remove this after debugging
    console.log('AppShell debug:', {
        isOpen,
        shouldCollapse,
        variant,
        finalDefaultOpen: shouldCollapse ? false : isOpen,
    });

    if (variant === 'header') {
        return (
            <div className="flex min-h-screen w-full flex-col">{children}</div>
        );
    }

    // Auto-collapse sidebar on Maps page, otherwise use default state
    const defaultOpen = shouldCollapse ? false : isOpen;

    return (
        <SidebarProvider defaultOpen={defaultOpen}>{children}</SidebarProvider>
    );
}
