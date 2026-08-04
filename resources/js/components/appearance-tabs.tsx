import type { LucideIcon } from 'lucide-react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: Appearance; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'system', icon: Monitor, label: 'System' },
    ];

    return (
        <div
            className={cn(
                'grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl',
                className,
            )}
            {...props}
        >
            {tabs.map(({ value, icon: Icon, label }) => {
                const isActive = appearance === value;
                return (
                    <button
                        key={value}
                        type="button"
                        onClick={() => updateAppearance(value)}
                        className={cn(
                            'group relative flex flex-col items-center justify-between rounded-xl border p-4 text-center transition-all duration-200 cursor-pointer',
                            isActive
                                ? 'border-blue-600 dark:border-blue-500 bg-blue-50/40 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 ring-2 ring-blue-500/20 shadow-xs'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40',
                        )}
                    >
                        {/* Visual Mockup Preview Box */}
                        <div
                            className={cn(
                                'w-full h-16 rounded-lg mb-3 border p-2 flex flex-col justify-between overflow-hidden transition-colors',
                                value === 'light'
                                    ? 'bg-slate-100 border-slate-300'
                                    : value === 'dark'
                                      ? 'bg-slate-950 border-slate-800'
                                      : 'bg-gradient-to-r from-slate-100 to-slate-950 border-slate-300 dark:border-slate-800',
                            )}
                        >
                            <div className="flex items-center gap-1">
                                <div
                                    className={cn(
                                        'size-2 rounded-full',
                                        value === 'light'
                                            ? 'bg-blue-500'
                                            : 'bg-blue-400',
                                    )}
                                />
                                <div
                                    className={cn(
                                        'h-1.5 w-10 rounded-full',
                                        value === 'light'
                                            ? 'bg-slate-300'
                                            : 'bg-slate-800',
                                    )}
                                />
                            </div>
                            <div className="space-y-1">
                                <div
                                    className={cn(
                                        'h-1.5 w-full rounded-full',
                                        value === 'light'
                                            ? 'bg-slate-200'
                                            : 'bg-slate-800/80',
                                    )}
                                />
                                <div
                                    className={cn(
                                        'h-1.5 w-2/3 rounded-full',
                                        value === 'light'
                                            ? 'bg-slate-300'
                                            : 'bg-slate-700',
                                    )}
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Icon
                                className={cn(
                                    'size-4',
                                    isActive
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-slate-400 dark:text-slate-500',
                                )}
                            />
                            <span className="text-xs font-semibold">
                                {label}
                            </span>
                        </div>
                    </button>
                );
            })}
        </div>
    );

}
