import { Link, usePage } from '@inertiajs/react';
import {
    Archive,
    CircleHelp,
    LogOut,
    LucideIcon,
    Moon,
    Settings,
    Shield,
    Sun,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { useInitials } from '@/hooks/use-initials';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import type { SharedData } from '@/types';

export interface ActionSheetExtraLink {
    label: string;
    href: string;
    icon: LucideIcon;
    badgeCount?: number;
    badgeVariant?: 'urgent' | 'warning' | 'default';
    description?: string;
}

export interface ActionSheetSection {
    title?: string;
    items: ActionSheetExtraLink[];
}

interface MobileActionSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    sections?: ActionSheetSection[];
}

export function MobileActionSheet({
    open,
    onOpenChange,
    title = 'Menu & Account',
    sections = [],
}: MobileActionSheetProps) {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const currentUrl = page.url || '';
    const user = auth?.user;
    const getInitials = useInitials();
    const { appearance, updateAppearance } = useAppearance();

    if (!user) return null;

    const displayName =
        user.first_name || user.last_name
            ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim()
            : user.username || 'User';

    const initials = getInitials(displayName);

    const roleLabels: Record<string, string> = {
        vendor: 'Market Stallholder',
        revenue_clerk_collector: 'Revenue Clerk Collector',
        market_supervisor: 'Market Supervisor',
        head: 'MEEDO Head Administrator',
    };

    const roleBadgeLabel = roleLabels[user.role] || user.role;

    const handleLinkClick = () => {
        onOpenChange(false);
    };

    const toggleTheme = () => {
        updateAppearance(appearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="bottom"
                className="p-0 max-h-[85vh] rounded-t-3xl border-t border-slate-200/90 dark:border-slate-800 bg-white/98 dark:bg-slate-900/98 backdrop-blur-2xl shadow-2xl flex flex-col focus:outline-hidden pb-[env(safe-area-inset-bottom,16px)]"
            >
                {/* Visual Tactile Pull Bar */}
                <div className="pt-3 pb-1 flex justify-center shrink-0">
                    <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700/80" />
                </div>

                {/* Sheet Accessible Header */}
                <SheetHeader className="px-5 py-2 border-b border-slate-100 dark:border-slate-800/80 flex flex-row items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <SheetTitle className="text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                            {title}
                        </SheetTitle>
                    </div>

                    <SheetDescription className="sr-only">
                        Mobile action sheet for quick navigation, profile, and
                        system utilities.
                    </SheetDescription>
                </SheetHeader>

                {/* Scrollable Body */}
                <div className="px-4 py-3 overflow-y-auto overscroll-contain flex-1 space-y-4">
                    {/* User Profile Card */}
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-50/70 to-indigo-50/40 dark:from-blue-950/30 dark:to-indigo-950/20 border border-blue-100/80 dark:border-blue-900/40 flex items-center gap-3">
                        <div className="relative shrink-0">
                            <Avatar className="size-11 rounded-full ring-2 ring-blue-500/20 shadow-xs">
                                <AvatarImage
                                    src={user.avatar}
                                    alt={displayName}
                                />
                                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-sm">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                        </div>
                        <div className="flex flex-col min-w-0 flex-1 leading-tight">
                            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {displayName}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {user.email}
                            </span>
                            <div className="mt-1.5 flex items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-100/90 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                                    <Shield className="size-2.5" />
                                    {roleBadgeLabel}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Dynamic Extra Role Sections if present */}
                    {sections.map((section, sIdx) => (
                        <div
                            key={section.title || sIdx}
                            className="space-y-1.5"
                        >
                            {section.title && (
                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1">
                                    {section.title}
                                </span>
                            )}
                            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80 bg-white/70 dark:bg-slate-900/60">
                                {section.items.map((item) => {
                                    const Icon = item.icon;
                                    const isItemActive =
                                        currentUrl === item.href ||
                                        (item.href !== '/' &&
                                            currentUrl.startsWith(item.href));
                                    return (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            onClick={handleLinkClick}
                                            className={`flex items-center justify-between p-3 transition-colors min-h-[44px] ${
                                                isItemActive
                                                    ? 'bg-blue-50/90 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold'
                                                    : 'text-slate-700 dark:text-slate-200 hover:bg-blue-50/60 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div
                                                    className={`size-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                                        isItemActive
                                                            ? 'bg-blue-600 text-white shadow-xs'
                                                            : 'bg-blue-100/70 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
                                                    }`}
                                                >
                                                    <Icon className="size-4" />
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-xs font-semibold truncate">
                                                        {item.label}
                                                    </span>
                                                    {item.description && (
                                                        <span
                                                            className={`text-[10px] truncate ${
                                                                isItemActive
                                                                    ? 'text-blue-600/80 dark:text-blue-300 font-medium'
                                                                    : 'text-slate-500 dark:text-slate-400'
                                                            }`}
                                                        >
                                                            {item.description}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            {item.badgeCount &&
                                            item.badgeCount > 0 ? (
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                        item.badgeVariant ===
                                                        'urgent'
                                                            ? 'bg-red-500 text-white'
                                                            : item.badgeVariant ===
                                                                'warning'
                                                              ? 'bg-amber-500 text-white'
                                                              : 'bg-blue-600 text-white'
                                                    }`}
                                                >
                                                    {item.badgeCount}
                                                </span>
                                            ) : null}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}

                    {/* Standard Account & System Actions */}
                    <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1">
                            Account & Preferences
                        </span>
                        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80 bg-white/70 dark:bg-slate-900/60">
                            {/* Profile & Settings */}
                            <Link
                                href={edit()}
                                onClick={handleLinkClick}
                                className="flex items-center justify-between p-3 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors min-h-[44px]"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                                        <Settings className="size-4" />
                                    </div>
                                    <span className="text-xs font-semibold">
                                        Account Settings
                                    </span>
                                </div>
                            </Link>

                            {/* Activity Logs */}
                            <Link
                                href="/archive"
                                onClick={handleLinkClick}
                                className="flex items-center justify-between p-3 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors min-h-[44px]"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-xl bg-purple-100/70 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                                        <Archive className="size-4" />
                                    </div>
                                    <span className="text-xs font-semibold">
                                        Activity Logs & Audit
                                    </span>
                                </div>
                            </Link>

                            {/* Help & Support */}
                            <Link
                                href="/help"
                                onClick={handleLinkClick}
                                className="flex items-center justify-between p-3 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors min-h-[44px]"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-xl bg-emerald-100/70 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                        <CircleHelp className="size-4" />
                                    </div>
                                    <span className="text-xs font-semibold">
                                        Help & User Guide
                                    </span>
                                </div>
                            </Link>

                            {/* Dark Mode Toggle Button */}
                            <button
                                type="button"
                                onClick={toggleTheme}
                                className="w-full flex items-center justify-between p-3 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors min-h-[44px] cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-xl bg-amber-100/70 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                        {appearance === 'dark' ? (
                                            <Sun className="size-4" />
                                        ) : (
                                            <Moon className="size-4" />
                                        )}
                                    </div>
                                    <span className="text-xs font-semibold">
                                        {appearance === 'dark'
                                            ? 'Light Theme'
                                            : 'Dark Theme'}
                                    </span>
                                </div>
                                <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">
                                    {appearance}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Log Out CTA */}
                    <Link
                        href={logout()}
                        method="post"
                        as="button"
                        onClick={handleLinkClick}
                        className="w-full flex items-center justify-center gap-2 p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 text-xs font-bold hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors min-h-[44px] cursor-pointer"
                    >
                        <LogOut className="size-4" />
                        Log Out
                    </Link>
                </div>
            </SheetContent>
        </Sheet>
    );
}
