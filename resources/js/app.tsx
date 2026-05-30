import '@aejkatappaja/phantom-ui';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';
import { Toaster } from './components/ui/sonner';
import { initializeTheme } from './hooks/use-appearance';
import { QueryProvider } from './providers/QueryClientProvider';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Eager-load all pages so Inertia can swap views immediately (no per-route chunk fetch on click).
const pages = import.meta.glob('./pages/**/*.tsx', { eager: true }) as Record<
    string,
    Promise<unknown> | (() => Promise<unknown>)
>;

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    progress: {
        delay: 150,
        color: '#2563eb',
        includeCSS: true,
        showSpinner: false,
    },
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, pages),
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
                    <App {...props} />
                </QueryProvider>
            </StrictMode>,
        );
    },
});

// This will set light / dark mode on load...
initializeTheme();
