import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface AuthenticatedLayoutProps {
    children: ReactNode;
    header?: ReactNode;
    title?: string;
}

export default function AuthenticatedLayout({ children, header, title }: AuthenticatedLayoutProps) {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Skip link for keyboard accessibility */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-md focus:shadow-md text-xs font-semibold"
            >
                Skip to main content
            </a>

            {title && <Head title={title} />}
            
            {header && (
                <header className="bg-white shadow-sm border-b">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main id="main-content">{children}</main>
        </div>
    );
}
