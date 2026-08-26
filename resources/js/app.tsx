import '@aejkatappaja/phantom-ui';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';
import { LogoutLoading } from './components/ui/loading';
import { Toaster } from './components/ui/sonner';
import { initializeTheme } from './hooks/use-appearance';
import './lib/axios';
import { initOptimisticNavigation } from './lib/optimistic-navigation';
import { QueryProvider } from './providers/QueryClientProvider';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

initOptimisticNavigation();

// Lazy-load all pages to split into separate chunks (improves load time)
const pages = import.meta.glob('./pages/**/*.tsx') as Record<
    string,
    Promise<unknown> | (() => Promise<unknown>)
>;

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    progress: {
        delay: 0,
        color: '#2563eb',
        includeCSS: true,
        showSpinner: false,
    },
    resolve: async (name) => {
        const page = (await resolvePageComponent(
            `./pages/${name}.tsx`,
            pages,
        )) as { default: { layout?: unknown } };

        // Exclude unauthenticated auth / public / pending approval / error pages from default sidebar layout
        const isPublicOrAuth =
            name.startsWith('auth/') ||
            name.startsWith('Landing-Page') ||
            name === 'welcome' ||
            name === 'Vendor/PendingApproval' ||
            name === 'Error' ||
            name.startsWith('Error');

        if (!isPublicOrAuth && page.default && !page.default.layout) {
            const AppSidebarLayout = (
                await import('./layouts/app/app-sidebar-layout')
            ).default;
            page.default.layout = (children: React.ReactNode) => (
                <AppSidebarLayout>{children}</AppSidebarLayout>
            );
        }

        return page;
    },
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <StrictMode>
                <QueryProvider>
                    <Toaster
                        position="top-center"
                        richColors
                        theme="light"
                        toastOptions={{
                            // 'rounded-[22px]' gives it that signature "blob" or "squircle" look
                            // 'border-none' and 'shadow-2xl' make it pop like a physical object
                            className:
                                'p-4 !rounded-[22px] !border-none !shadow-[0_20px_50px_rgba(0,0,0,0.2)]',
                            classNames: {
                                // High-contrast white text for the emerald background
                                title: 'text-white! font-bold text-[14px] tracking-tight',
                                description:
                                    'text-emerald-50! text-[12px] opacity-90 font-medium',
                                // Ensuring the success state uses your clean emerald green
                                success: 'bg-emerald-600! text-white!',
                                error: 'bg-rose-600! text-white!',
                            },
                        }}
                    />
                    <LogoutLoading />
                    <App {...props} />
                </QueryProvider>
            </StrictMode>,
        );
    },
});

// This will set light / dark mode on load...
initializeTheme();
