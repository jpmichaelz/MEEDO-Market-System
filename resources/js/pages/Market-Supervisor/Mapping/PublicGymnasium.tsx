import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import LambagoCafeFP from './LambagoCafeFP';
import type { Stall } from './types';

interface PublicGymnasiumProps {
    stalls: Stall[];
}

// Main component
export default function PublicGymnasium({
    stalls: initialStalls,
}: PublicGymnasiumProps) {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');

    // Extract unique establishments from stalls
    const establishments = useMemo(() => {
        const uniqueEstablishments = new Set<string>();
        initialStalls.forEach((stall) => {
            uniqueEstablishments.add(stall.establishment);
        });
        return Array.from(uniqueEstablishments).sort();
    }, [initialStalls]);

    // Filter stalls based on selected establishment
    const filteredStalls = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return initialStalls;
        }
        return initialStalls.filter(
            (stall) => stall.establishment === selectedEstablishment,
        );
    }, [initialStalls, selectedEstablishment]);

    return (
        <AppSidebarLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Market Supervisor', href: '/market-supervisor' },
                { title: 'Stall Mapping', href: '#' },
            ]}
        >
            <Head title="Stall Mapping" />

            <div className="p-3 md:p-4 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 overflow-hidden backdrop-blur-sm transition-colors duration-300">
                    <div className="p-2 border-b border-blue-200/50 dark:border-blue-500/20 transition-colors duration-300">
                        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Public Gymnasium Floor Plan
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Interactive stall mapping view with dynamic
                            establishment switching
                        </p>
                    </div>
                    <div className="p-3 border-b border-blue-200/50 dark:border-blue-500/20 transition-colors duration-300">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <svg
                                    className="w-4 h-4 text-gray-500 dark:text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                                    />
                                </svg>
                                <label
                                    htmlFor="establishment-filter"
                                    className="text-sm font-medium text-gray-700 dark:text-gray-300"
                                >
                                    Filter by Establishment:
                                </label>
                            </div>
                            <select
                                id="establishment-filter"
                                value={selectedEstablishment}
                                onChange={(e) =>
                                    setSelectedEstablishment(e.target.value)
                                }
                                className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 cursor-pointer hover:border-gray-400 dark:hover:border-gray-500"
                            >
                                <option value="all">All Establishments</option>
                                {establishments.map((establishment) => (
                                    <option
                                        key={establishment}
                                        value={establishment}
                                    >
                                        {establishment
                                            .replace('_', ' ')
                                            .replace(/\b\w/g, (l) =>
                                                l.toUpperCase(),
                                            )}
                                    </option>
                                ))}
                            </select>
                            {selectedEstablishment !== 'all' && (
                                <button
                                    onClick={() =>
                                        setSelectedEstablishment('all')
                                    }
                                    className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200 flex items-center gap-1"
                                >
                                    <svg
                                        className="w-3 h-3"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                    Clear
                                </button>
                            )}
                        </div>
                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            Showing {filteredStalls.length} of{' '}
                            {initialStalls.length} stalls
                            {selectedEstablishment !== 'all' && (
                                <span className="ml-1">
                                    in{' '}
                                    <span className="font-medium text-gray-700 dark:text-gray-300">
                                        {selectedEstablishment
                                            .replace('_', ' ')
                                            .replace(/\b\w/g, (l) =>
                                                l.toUpperCase(),
                                            )}
                                    </span>
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Dynamic Map Container */}
                    <div className="h-[80vh] bg-slate-200/50 dark:bg-gray-800/50 relative overflow-hidden transition-colors duration-300">
                        {selectedEstablishment === 'lambago_cafe_barangay_6' ? (
                            <LambagoCafeFP stalls={filteredStalls} />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <div className="text-center">
                                    <svg
                                        className="w-16 h-16 mx-auto text-gray-400 mb-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                                        />
                                    </svg>
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                        Public Gymnasium Map
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                        {selectedEstablishment === 'all'
                                            ? 'Select an establishment to view its floor plan'
                                            : `No map available for ${selectedEstablishment.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`}
                                    </p>
                                    {selectedEstablishment === 'all' && (
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Use the filter above to switch
                                            between different establishment
                                            floor plans
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
