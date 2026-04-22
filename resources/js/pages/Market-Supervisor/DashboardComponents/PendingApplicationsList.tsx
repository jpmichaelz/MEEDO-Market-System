import { Link } from '@inertiajs/react';
import { SquareArrowOutUpRight, Users } from 'lucide-react';
import { useState } from 'react';

import { route } from 'ziggy-js';

interface PendingApplication {
    application_id: number;
    application_type: 'rental' | 'loi';
    application_status: string;
    submitted_at: string;
    vendor_name: string;
    stall_number: string;
    stall_establishment: string;
}

interface PendingApplicationsListProps {
    pendingApplications: PendingApplication[];
}

export default function PendingApplicationsList({
    pendingApplications,
}: PendingApplicationsListProps) {
    const [filter, setFilter] = useState<'all' | 'loi' | 'rental'>('all');

    // Filter applications based on selected filter
    const filteredApplications = pendingApplications.filter((app) => {
        if (filter === 'all') return true;
        // Use the application_type field to distinguish between LOI and Rental
        return app.application_type === filter;
    });

    return (
        <div className="lg:col-span-2 bg-slate-50/80 dark:bg-gray-800/80 p-3 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
            <div className="flex justify-between items-center mb-3">
                <h2 className="font-semibold text-blue-900 dark:text-blue-100">
                    Pending Applications
                </h2>
                <div className="flex items-center gap-2">
                    {/* Filter Buttons */}
                    <div className="flex bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-1">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                filter === 'all'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                            }`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('loi')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                filter === 'loi'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200'
                            }`}
                        >
                            LOI
                        </button>
                        <button
                            onClick={() => setFilter('rental')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                filter === 'rental'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200'
                            }`}
                        >
                            Rental
                        </button>
                    </div>
                    <Link
                        href={route(
                            'market-supervisor.rental-applications.index',
                        )}
                        className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                    >
                        View all →
                    </Link>
                </div>
            </div>

            <div className="space-y-1">
                {filteredApplications.length > 0 ? (
                    filteredApplications.map((application) => (
                        <div
                            key={application.application_id}
                            className={`rounded-lg p-2 border transition-all duration-200
                                ${
                                    application.application_status === 'pending'
                                        ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300/70 dark:border-amber-600/50'
                                        : application.application_status ===
                                            'under_review'
                                          ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300/70 dark:border-blue-600/50'
                                          : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                {application.vendor_name}
                                            </span>
                                        </div>
                                        {application.application_type ===
                                        'rental' ? (
                                            <>
                                                <span className="text-xs text-gray-500">
                                                    • Stall{' '}
                                                    {application.stall_number}
                                                </span>
                                                <span className="text-xs text-blue-500/60">
                                                    •{' '}
                                                    {
                                                        application.stall_establishment
                                                    }
                                                </span>
                                            </>
                                        ) : (
                                            <span className="text-xs text-purple-500/60">
                                                • Letter of Intent
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span
                                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                                application.application_status ===
                                                'pending'
                                                    ? 'bg-amber-100/80 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                                                    : application.application_status ===
                                                        'under_review'
                                                      ? 'bg-blue-100/80 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200'
                                                      : 'bg-gray-100/80 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
                                            }`}
                                        >
                                            {application.application_status ===
                                            'pending'
                                                ? 'Pending'
                                                : application.application_status ===
                                                    'under_review'
                                                  ? 'Under Review'
                                                  : 'Submitted'}
                                        </span>
                                        <span className="text-xs text-gray-400">
                                            {application.submitted_at}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button className="p-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900 dark:text-blue-300 dark:hover:bg-blue-800 transition-colors cursor-pointer">
                                        <SquareArrowOutUpRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                        <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                            <Users className="w-5 h-5 text-gray-400" />
                        </div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            No pending applications
                        </p>
                        <p className="text-xs mt-1 text-gray-500 dark:text-gray-400">
                            All rental applications have been reviewed
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
