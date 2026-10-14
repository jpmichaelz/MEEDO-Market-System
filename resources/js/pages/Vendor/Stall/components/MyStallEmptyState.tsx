import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, Plus, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const MyStallEmptyState: React.FC = () => {
    return (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-6 sm:p-12 text-center shadow-sm">
            <div className="max-w-md mx-auto flex flex-col items-center">
                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 flex items-center justify-center mb-3 sm:mb-4 shadow-2xs">
                    <Store className="h-6 w-6 sm:h-7 sm:w-7" />
                </div>

                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    No Active Stall Assigned Yet
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    You don't have an active stall rental contract at the moment. Browse available stalls or submit a rental application to get started.
                </p>

                <div className="mt-5 sm:mt-6 w-full sm:w-auto">
                    <Link
                        href="/vendor/rental-application"
                        className="w-full sm:w-auto block"
                    >
                        <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl gap-2 cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 min-h-[42px] justify-center">
                            <Plus className="w-4 h-4 shrink-0" />
                            <span>Apply for Stall Rental</span>
                            <ArrowRight className="w-4 h-4 shrink-0" />
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
};
