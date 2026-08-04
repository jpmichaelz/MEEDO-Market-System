import { Link } from '@inertiajs/react';
import { KeyRound, Palette, ShieldCheck, User } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { show } from '@/routes/two-factor';
import { edit as editPassword } from '@/routes/user-password';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        href: edit(),
        icon: User,
    },
    {
        title: 'Password',
        href: editPassword(),
        icon: KeyRound,
    },
    {
        title: 'Two-Factor Auth',
        href: show(),
        icon: ShieldCheck,
    },
    {
        title: 'Appearance',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentUrl } = useCurrentUrl();

    // When server-side rendering, we only render the layout on the client...
    if (typeof window === 'undefined') {
        return null;
    }

    return (
        <div className="space-y-4">
            {/* Simple Compact Header Banner */}
            <div className="relative overflow-hidden rounded-xl border border-blue-500/20 dark:border-blue-400/30 bg-gradient-to-r from-blue-500/10 via-indigo-500/5 to-transparent dark:from-blue-900/20 dark:via-indigo-900/10 p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                        <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                            Account Settings
                        </h1>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Manage your profile preferences, security, password, and application appearance.
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:space-x-6">
                <aside className="w-full lg:w-52 shrink-0 mb-4 lg:mb-0">
                    <nav
                        className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible space-x-1.5 lg:space-x-0 lg:space-y-1 pb-2 lg:pb-0"
                        aria-label="Settings navigation"
                    >
                        {sidebarNavItems.map((item, index) => {
                            const active = item.href ? isCurrentUrl(item.href) : false;
                            const IconComponent = item.icon;
                            return (
                                <Button
                                    key={`${item.href ? toUrl(item.href) : 'no-href'}-${index}`}
                                    size="sm"
                                    variant="ghost"
                                    asChild
                                    className={cn(
                                        'justify-start font-medium text-xs h-9 px-3 rounded-lg transition-all duration-200 shrink-0',
                                        active
                                            ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold border border-blue-200/80 dark:border-blue-800/50 shadow-2xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50',
                                    )}
                                >
                                    <Link href={item.href}>
                                        {IconComponent && (
                                            <IconComponent className={cn("size-3.5 shrink-0 mr-2", active ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500")} />
                                        )}
                                        <span>{item.title}</span>
                                    </Link>
                                </Button>
                            );
                        })}
                    </nav>
                </aside>

                <Separator className="my-3 lg:hidden" />

                <div className="flex-1 min-w-0">
                    <section className="max-w-xl space-y-6">
                        {children}
                    </section>
                </div>
            </div>
        </div>
    );
}
