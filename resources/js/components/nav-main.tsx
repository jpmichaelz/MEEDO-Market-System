import { NavBadge, NavBadgeDot } from '@/components/sidebar/NavBadge';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarTrigger,
    useSidebar,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { prepareOptimisticNavigation } from '@/lib/optimistic-navigation';
import type { NavGroup, NavItem, SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

export function NavMain({
    groups,
    items = [],
    supportItems = [],
}: {
    groups?: NavGroup[];
    items?: NavItem[];
    supportItems?: NavItem[];
}) {
    const { setOpenMobile } = useSidebar();
    const { isCurrentUrl } = useCurrentUrl();
    const { url, props } = usePage<SharedData>();
    const navigationBadges = props.navigationBadges || {};

    const handleNavClick = () => {
        setOpenMobile(false);
    };

    const resolvedGroups: NavGroup[] =
        groups && groups.length > 0 ? groups : [{ items }];

    const allItems = [
        ...resolvedGroups.flatMap((g) => g.items),
        ...supportItems,
    ];

    const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
        try {
            const saved = localStorage.getItem('sidebar-expanded-items');
            const initialSet = saved
                ? new Set<string>(JSON.parse(saved))
                : new Set<string>();

            // Auto-expand items that have active children on initial load
            allItems.forEach((item) => {
                if (
                    item.children?.some(
                        (child) => child.href && isCurrentUrl(child.href),
                    )
                ) {
                    initialSet.add(item.title);
                }
            });

            return initialSet;
        } catch {
            return new Set<string>();
        }
    });

    useEffect(() => {
        localStorage.setItem(
            'sidebar-expanded-items',
            JSON.stringify([...expandedItems]),
        );
    }, [expandedItems]);

    // Auto-expand when URL changes to a new route
    useEffect(() => {
        allItems.forEach((item) => {
            if (
                item.children?.some(
                    (child) => child.href && isCurrentUrl(child.href),
                )
            ) {
                setExpandedItems((prev) => {
                    if (prev.has(item.title)) return prev;
                    const next = new Set(prev);
                    next.add(item.title);
                    return next;
                });
            }
        });
    }, [url]);

    const toggleExpanded = (title: string) => {
        setExpandedItems((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(title)) {
                newSet.delete(title);
            } else {
                newSet.add(title);
            }
            return newSet;
        });
    };

    const renderMenuItem = (item: NavItem) => {
        const hasChildren = item.children && item.children.length > 0;
        const isExpanded = expandedItems.has(item.title);
        const isActive = item.href ? isCurrentUrl(item.href) : false;
        const badgeCount = item.badgeKey
            ? navigationBadges[item.badgeKey]
            : undefined;

        const buttonClasses = `
            flex items-center rounded-lg transition-all duration-200 w-full relative overflow-hidden cursor-pointer
            ${
                isActive
                    ? '!bg-blue-600 !text-white shadow-lg shadow-blue-500/25 border border-blue-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-md border border-transparent hover:border-blue-200 dark:hover:border-blue-800'
            }
            group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:gap-0
            group-data-[state=open]:px-2.5 group-data-[state=open]:py-1.5 group-data-[state=open]:gap-1.5
            px-2.5 py-1.5 gap-1.5
        `;

        return (
            <SidebarMenuItem key={item.title}>
                {hasChildren ? (
                    <>
                        <SidebarMenuButton
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleExpanded(item.title);
                            }}
                            isActive={isActive}
                            tooltip={{
                                children:
                                    badgeCount && badgeCount > 0
                                        ? `${item.title} (${badgeCount} pending)`
                                        : item.title,
                            }}
                            className={buttonClasses}
                        >
                            <div className="relative inline-flex items-center justify-center shrink-0">
                                {item.icon && (
                                    <item.icon className="h-4 w-4 shrink-0" />
                                )}
                                <NavBadgeDot
                                    count={badgeCount}
                                    variant={item.badgeVariant}
                                />
                            </div>
                            <div className="flex flex-col leading-tight text-left group-data-[collapsible=icon]:hidden min-w-0 overflow-hidden whitespace-nowrap">
                                <span className="font-semibold text-[11px] leading-none truncate">
                                    {item.title}
                                </span>
                                {item.description && (
                                    <span
                                        className={`text-[9px] mt-0.5 truncate ${isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}
                                    >
                                        {item.description}
                                    </span>
                                )}
                            </div>
                            <div className="ml-auto flex items-center gap-1.5 group-data-[collapsible=icon]:hidden">
                                <NavBadge
                                    count={badgeCount}
                                    variant={item.badgeVariant}
                                    isActive={isActive}
                                />
                                {isExpanded ? (
                                    <ChevronDown className="h-3 w-3 opacity-70 shrink-0" />
                                ) : (
                                    <ChevronRight className="h-3 w-3 opacity-70 shrink-0" />
                                )}
                            </div>
                        </SidebarMenuButton>

                        {isExpanded && (
                            <SidebarMenuSub className="ml-3 border-l border-blue-200 dark:border-blue-800 pl-1.5 mt-0.5 gap-0.5 group-data-[collapsible=icon]:hidden">
                                {item.children?.map((child) => (
                                    <SidebarMenuSubItem key={child.title}>
                                        <SidebarMenuSubButton
                                            asChild
                                            isActive={
                                                child.href
                                                    ? isCurrentUrl(child.href)
                                                    : false
                                            }
                                        >
                                            <Link
                                                href={child.href || '#'}
                                                prefetch={['click']}
                                                cacheFor="30s"
                                                onClick={handleNavClick}
                                                onMouseDown={() =>
                                                    prepareOptimisticNavigation(
                                                        child.href,
                                                    )
                                                }
                                                className={`px-2 py-0.5 rounded-md text-[11px] transition-all duration-200 flex items-center justify-between gap-1.5 ${
                                                    child.href &&
                                                    isCurrentUrl(child.href)
                                                        ? 'text-blue-600 dark:text-blue-400 font-semibold bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                                                        : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                                                }`}
                                            >
                                                <div className="flex items-center gap-1.5 min-w-0 overflow-hidden whitespace-nowrap">
                                                    {child.icon && (
                                                        <child.icon className="h-3 w-3 shrink-0 opacity-80" />
                                                    )}
                                                    <span className="truncate">
                                                        {child.title}
                                                    </span>
                                                </div>
                                                {child.badgeKey && (
                                                    <NavBadge
                                                        count={
                                                            navigationBadges[
                                                                child.badgeKey
                                                            ]
                                                        }
                                                        variant={
                                                            child.badgeVariant
                                                        }
                                                    />
                                                )}
                                            </Link>
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                ))}
                            </SidebarMenuSub>
                        )}
                    </>
                ) : (
                    <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={{
                            children:
                                badgeCount && badgeCount > 0
                                    ? `${item.title} (${badgeCount} pending)`
                                    : item.title,
                        }}
                        className={buttonClasses}
                    >
                        <Link
                            href={item.href || '#'}
                            prefetch={['click']}
                            cacheFor="30s"
                            onClick={handleNavClick}
                            onMouseDown={() =>
                                prepareOptimisticNavigation(item.href)
                            }
                            className="flex items-center w-full justify-start group-data-[collapsible=icon]:justify-center"
                        >
                            <div className="relative inline-flex items-center justify-center shrink-0">
                                {item.icon && (
                                    <item.icon className="h-4 w-4 shrink-0" />
                                )}
                                <NavBadgeDot
                                    count={badgeCount}
                                    variant={item.badgeVariant}
                                />
                            </div>
                            <div className="flex flex-col ml-2 leading-tight text-left group-data-[collapsible=icon]:hidden min-w-0 overflow-hidden whitespace-nowrap">
                                <span className="font-semibold text-[11px] leading-none truncate">
                                    {item.title}
                                </span>
                                {item.description && (
                                    <span
                                        className={`text-[9px] mt-0.5 truncate ${isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}
                                    >
                                        {item.description}
                                    </span>
                                )}
                            </div>
                            <NavBadge
                                count={badgeCount}
                                variant={item.badgeVariant}
                                isActive={isActive}
                            />
                        </Link>
                    </SidebarMenuButton>
                )}
            </SidebarMenuItem>
        );
    };

    return (
        <SidebarGroup className="px-3 py-4 group-data-[collapsible=icon]:px-0 flex flex-col flex-1 justify-between">
            <div>
                {/* Main Navigation Header with Trigger */}
                <div className="flex items-center justify-between mb-2 group-data-[collapsible=icon]:justify-center">
                    <SidebarGroupLabel className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.15em] px-2 group-data-[collapsible=icon]:hidden">
                        Navigation Menu
                    </SidebarGroupLabel>
                    <SidebarTrigger className="flex-shrink-0 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400" />
                </div>

                <div className="flex flex-col gap-1.5">
                    {resolvedGroups.map((group, groupIdx) => (
                        <div
                            key={group.title || groupIdx}
                            className="flex flex-col"
                        >
                            {groupIdx > 0 && (
                                <div className="border-t border-slate-200/60 dark:border-slate-800/60 my-1 mx-2" />
                            )}

                            {group.title && (
                                <div className="px-2 pt-1.5 pb-0.5 group-data-[collapsible=icon]:hidden">
                                    <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                        {group.title}
                                    </span>
                                </div>
                            )}

                            <SidebarMenu className="gap-1">
                                {group.items.map((item) =>
                                    renderMenuItem(item),
                                )}
                            </SidebarMenu>
                        </div>
                    ))}
                </div>
            </div>

            {supportItems && supportItems.length > 0 && (
                <div className="mt-auto pt-3">
                    <div className="my-2 border-t border-slate-200/60 dark:border-slate-800/60 mx-1" />

                    <div className="mb-1 px-2 group-data-[collapsible=icon]:hidden">
                        <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                            Support
                        </span>
                    </div>

                    <SidebarMenu className="gap-1">
                        {supportItems.map((item) => renderMenuItem(item))}
                    </SidebarMenu>
                </div>
            )}
        </SidebarGroup>
    );
}
