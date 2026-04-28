import { FileText } from 'lucide-react';

import type { Application } from '../types';

interface ApplicationStatsProps {
    applications: Application[];
}

export default function ApplicationStats({
    applications,
}: ApplicationStatsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        Total Applications
                    </span>
                </div>
                <p className="text-2xl font-bold text-blue-900 dark:text-blue-100 mt-1">
                    {applications.length}
                </p>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                        Pending
                    </span>
                </div>
                <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100 mt-1">
                    {
                        applications.filter(
                            (app: Application) => app.status === 'pending',
                        ).length
                    }
                </p>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium text-green-800 dark:text-green-200">
                        Approved
                    </span>
                </div>
                <p className="text-2xl font-bold text-green-900 dark:text-green-100 mt-1">
                    {
                        applications.filter(
                            (app: Application) => app.status === 'approved',
                        ).length
                    }
                </p>
            </div>

            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-red-600 dark:text-red-400" />
                    <span className="text-sm font-medium text-red-800 dark:text-red-200">
                        Rejected
                    </span>
                </div>
                <p className="text-2xl font-bold text-red-900 dark:text-red-100 mt-1">
                    {
                        applications.filter(
                            (app: Application) => app.status === 'rejected',
                        ).length
                    }
                </p>
            </div>
        </div>
    );
}
