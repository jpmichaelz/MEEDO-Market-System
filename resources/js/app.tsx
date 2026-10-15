import '@aejkatappaja/phantom-ui';
import { createInertiaApp, router } from '@inertiajs/react';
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

// Keep CSRF meta tag up to date on Inertia SPA navigation
router.on('navigate', (event) => {
    const token = (event.detail.page.props as { csrf_token?: string })?.csrf_token;
    if (token) {
        const meta = document.querySelector('meta[name="csrf-token"]');
        if (meta) {
            meta.setAttribute('content', token);
        }
    }
});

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
                        position="top-right"
                        richColors
                        closeButton
                        theme="light"
                        toastOptions={{
                            className:
                                'text-sm font-medium shadow-lg border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900',
                            classNames: {
                                title: 'font-semibold text-slate-900 dark:text-white text-[13px]',
                                description:
                                    'text-slate-600 dark:text-slate-300 text-[12px] mt-0.5 leading-relaxed',
                                actionButton:
                                    'bg-blue-600! hover:bg-blue-700! text-white! font-semibold text-xs rounded-lg px-3 py-1.5 shadow-xs transition-colors',
                                cancelButton:
                                    'bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg px-3 py-1.5 transition-colors',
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
