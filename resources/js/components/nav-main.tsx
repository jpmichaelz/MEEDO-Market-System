import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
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

export function NavMain({
    groups,
    items = [],
    supportItems = [],
    isCompact = false,
}: {
    groups?: NavGroup[];
    items?: NavItem[];
    supportItems?: NavItem[];
    isCompact?: boolean;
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
        const rawCount = item.badgeKey
            ? navigationBadges[item.badgeKey]
            : undefined;
        const badgeCount =
            typeof rawCount === 'number'
                ? rawCount
                : typeof rawCount === 'string' && !isNaN(Number(rawCount))
                  ? Number(rawCount)
                  : undefined;
        const resolvedVariant =
            (item.badgeKey && navigationBadges[item.badgeKey + 'Variant']
                ? (navigationBadges[
                      item.badgeKey + 'Variant'
                  ] as 'urgent' | 'warning' | 'default')
                : item.badgeVariant) || 'default';
        const badgeLabelText = item.badgeLabel || 'pending';

        const buttonClasses = `
            group/nav-item flex items-center rounded-lg transition-all duration-150 ease-out w-full relative overflow-hidden cursor-pointer
            ${
                isActive
                    ? 'bg-gradient-to-r from-blue-50/90 to-indigo-50/50 dark:from-blue-950/50 dark:to-indigo-950/30 text-blue-600 dark:text-blue-400 font-semibold border border-blue-200/80 dark:border-blue-800/60 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-950 dark:hover:text-white border border-transparent hover:border-slate-200/70 dark:hover:border-slate-700/60 hover:shadow-2xs active:scale-[0.985] focus-visible:bg-slate-100/80 dark:focus-visible:bg-slate-800/60 focus-visible:text-slate-950 dark:focus-visible:text-white'
            }
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50
            group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:gap-0
            ${
                isCompact
                    ? 'group-data-[state=open]:px-2 group-data-[state=open]:py-1 group-data-[state=open]:gap-1.5 px-2 py-1 gap-1.5'
                    : 'group-data-[state=open]:px-2.5 group-data-[state=open]:py-1.5 group-data-[state=open]:gap-1.5 px-2.5 py-1.5 gap-1.5'
            }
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
                                        ? `${item.title} (${badgeCount} ${badgeLabelText})`
                                        : item.title,
                            }}
                            className={buttonClasses}
                        >
                            <div className="relative inline-flex items-center justify-center shrink-0">
                                {item.icon && (
                                    <item.icon
                                        className={`${isCompact ? 'h-3.5 w-3.5' : 'h-4 w-4'} shrink-0 transition-transform duration-200 ease-out ${
                                            isActive
                                                ? 'text-blue-600 dark:text-blue-400 stroke-[2.25]'
                                                : 'text-slate-500 dark:text-slate-400 group-hover/nav-item:text-blue-600 dark:group-hover/nav-item:text-blue-400 group-hover/nav-item:scale-110 group-focus-visible/nav-item:text-blue-600 dark:group-focus-visible/nav-item:text-blue-400 group-focus-visible/nav-item:scale-110'
                                        }`}
                                    />
                                )}
                                <NavBadgeDot
                                    count={badgeCount}
                                    variant={resolvedVariant}
                                />
                            </div>
                            <div className="flex flex-col leading-tight text-left group-data-[collapsible=icon]:hidden min-w-0 overflow-hidden whitespace-nowrap">
                                <span
                                    className={`font-semibold ${isCompact ? 'text-[10.5px]' : 'text-[11px]'} leading-none truncate transition-colors duration-150 ${
                                        isActive
                                            ? 'text-blue-600 dark:text-blue-400'
                                            : 'text-slate-700 dark:text-slate-200 group-hover/nav-item:text-slate-950 dark:group-hover/nav-item:text-white group-focus-visible/nav-item:text-slate-950 dark:group-focus-visible/nav-item:text-white'
                                    }`}
                                >
                                    {item.title}
                                </span>
                                {item.description && (
                                    <span
                                        className={`${isCompact ? 'text-[8.5px]' : 'text-[9px]'} mt-0.5 truncate transition-colors duration-150 ${
                                            isActive
                                                ? 'text-blue-600/75 dark:text-blue-400/75'
                                                : 'text-slate-400 dark:text-slate-500 group-hover/nav-item:text-slate-600 dark:group-hover/nav-item:text-slate-300 group-focus-visible/nav-item:text-slate-600 dark:group-focus-visible/nav-item:text-slate-300'
                                        }`}
                                    >
                                        {item.description}
                                    </span>
                                )}
                            </div>
                            <div className="ml-auto flex items-center gap-1.5 group-data-[collapsible=icon]:hidden">
                                <NavBadge
                                    count={badgeCount}
                                    variant={resolvedVariant}
                                    isActive={isActive}
                                    className={isCompact ? 'min-w-[1.1rem] h-3.5 px-1 text-[9px]' : ''}
                                />
                                {isExpanded ? (
                                    <ChevronDown className={`${isCompact ? 'h-2.5 w-2.5' : 'h-3 w-3'} opacity-60 group-hover/nav-item:opacity-100 group-hover/nav-item:text-slate-900 dark:group-hover/nav-item:text-slate-100 group-focus-visible/nav-item:opacity-100 group-focus-visible/nav-item:text-slate-900 dark:group-focus-visible/nav-item:text-slate-100 transition-all duration-150 shrink-0`} />
                                ) : (
                                    <ChevronRight className={`${isCompact ? 'h-2.5 w-2.5' : 'h-3 w-3'} opacity-60 group-hover/nav-item:opacity-100 group-hover/nav-item:translate-x-0.5 group-hover/nav-item:text-slate-900 dark:group-hover/nav-item:text-slate-100 group-focus-visible/nav-item:opacity-100 group-focus-visible/nav-item:translate-x-0.5 group-focus-visible/nav-item:text-slate-900 dark:group-focus-visible/nav-item:text-slate-100 transition-all duration-150 shrink-0`} />
                                )}
                            </div>
                        </SidebarMenuButton>

                        {isExpanded && (
                            <SidebarMenuSub className="ml-3 border-l border-slate-200 dark:border-slate-800 pl-1.5 mt-0.5 gap-0.5 group-data-[collapsible=icon]:hidden">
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
                                                aria-label={child.title}
                                                prefetch={['click']}
                                                cacheFor="30s"
                                                onClick={handleNavClick}
                                                onMouseDown={() =>
                                                    prepareOptimisticNavigation(
                                                        child.href,
                                                    )
                                                }
                                                className={`group/sub-item ${isCompact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[11px]'} rounded-md transition-all duration-150 ease-out flex items-center justify-between gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                                                    child.href &&
                                                    isCurrentUrl(child.href)
                                                        ? 'text-blue-600 dark:text-blue-400 font-semibold bg-gradient-to-r from-blue-50/90 to-indigo-50/50 dark:from-blue-950/50 dark:to-indigo-950/30 border border-blue-200/80 dark:border-blue-800/60 shadow-2xs'
                                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:translate-x-1 active:scale-[0.99] focus-visible:text-slate-950 dark:focus-visible:text-white focus-visible:bg-slate-100/80 dark:focus-visible:bg-slate-800/60'
                                                }`}
                                            >
                                                <div className="flex items-center gap-1.5 min-w-0 overflow-hidden whitespace-nowrap">
                                                    {child.icon && (
                                                        <child.icon
                                                            className={`${isCompact ? 'h-2.5 w-2.5' : 'h-3 w-3'} shrink-0 transition-all duration-150 ${
                                                                child.href &&
                                                                isCurrentUrl(
                                                                    child.href,
                                                                )
                                                                    ? 'text-blue-600 dark:text-blue-400 stroke-[2.25] opacity-100'
                                                                    : 'opacity-70 group-hover/sub-item:opacity-100 group-hover/sub-item:text-blue-600 dark:group-hover/sub-item:text-blue-400 group-focus-visible/sub-item:opacity-100 group-focus-visible/sub-item:text-blue-600 dark:group-focus-visible/sub-item:text-blue-400'
                                                            }`}
                                                        />
                                                    )}
                                                    <span className="truncate">
                                                        {child.title}
                                                    </span>
                                                </div>
                                                {child.badgeKey && (
                                                    <NavBadge
                                                        count={
                                                            typeof navigationBadges[
                                                                child.badgeKey
                                                            ] === 'number'
                                                                ? (navigationBadges[
                                                                      child.badgeKey
                                                                  ] as number)
                                                                : typeof navigationBadges[
                                                                      child.badgeKey
                                                                  ] === 'string' &&
                                                                  !isNaN(
                                                                      Number(
                                                                          navigationBadges[
                                                                              child.badgeKey
                                                                          ],
                                                                      ),
                                                                  )
                                                                ? Number(
                                                                      navigationBadges[
                                                                          child.badgeKey
                                                                      ],
                                                                  )
                                                                : undefined
                                                        }
                                                        variant={
                                                            (child.badgeKey &&
                                                            navigationBadges[
                                                                child.badgeKey +
                                                                    'Variant'
                                                            ]
                                                                ? (navigationBadges[
                                                                      child.badgeKey +
                                                                          'Variant'
                                                                  ] as
                                                                      | 'urgent'
                                                                      | 'warning'
                                                                      | 'default')
                                                                : child.badgeVariant) ||
                                                            'default'
                                                        }
                                                        className={isCompact ? 'min-w-[1.1rem] h-3.5 px-1 text-[9px]' : ''}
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
                                    ? `${item.title} (${badgeCount} ${badgeLabelText})`
                                    : item.title,
                        }}
                        className={buttonClasses}
                    >
                        <Link
                            href={item.href || '#'}
                            aria-label={
                                badgeCount && badgeCount > 0
                                    ? `${item.title} (${badgeCount} ${badgeLabelText})`
                                    : item.title
                            }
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
                                    <item.icon
                                        className={`${isCompact ? 'h-3.5 w-3.5' : 'h-4 w-4'} shrink-0 transition-transform duration-200 ease-out ${
                                            isActive
                                                ? 'text-blue-600 dark:text-blue-400 stroke-[2.25]'
                                                : 'text-slate-500 dark:text-slate-400 group-hover/nav-item:text-blue-600 dark:group-hover/nav-item:text-blue-400 group-hover/nav-item:scale-110 group-focus-visible/nav-item:text-blue-600 dark:group-focus-visible/nav-item:text-blue-400 group-focus-visible/nav-item:scale-110'
                                        }`}
                                    />
                                )}
                                <NavBadgeDot
                                    count={badgeCount}
                                    variant={resolvedVariant}
                                />
                            </div>
                            <div className={`flex flex-col ${isCompact ? 'ml-1.5' : 'ml-2'} leading-tight text-left group-data-[collapsible=icon]:hidden min-w-0 overflow-hidden whitespace-nowrap`}>
                                <span
                                    className={`font-semibold ${isCompact ? 'text-[10.5px]' : 'text-[11px]'} leading-none truncate transition-colors duration-150 ${
                                        isActive
                                            ? 'text-blue-600 dark:text-blue-400'
                                            : 'text-slate-700 dark:text-slate-200 group-hover/nav-item:text-slate-950 dark:group-hover/nav-item:text-white group-focus-visible/nav-item:text-slate-950 dark:group-focus-visible/nav-item:text-white'
                                    }`}
                                >
                                    {item.title}
                                </span>
                                {item.description && (
                                    <span
                                        className={`${isCompact ? 'text-[8.5px]' : 'text-[9px]'} mt-0.5 truncate transition-colors duration-150 ${
                                            isActive
                                                ? 'text-blue-600/75 dark:text-blue-400/75'
                                                : 'text-slate-400 dark:text-slate-500 group-hover/nav-item:text-slate-600 dark:group-hover/nav-item:text-slate-300 group-focus-visible/nav-item:text-slate-600 dark:group-focus-visible/nav-item:text-slate-300'
                                        }`}
                                    >
                                        {item.description}
                                    </span>
                                )}
                            </div>
                            <NavBadge
                                count={badgeCount}
                                variant={resolvedVariant}
                                isActive={isActive}
                                className={isCompact ? 'min-w-[1.1rem] h-3.5 px-1 text-[9px]' : ''}
                            />
                        </Link>
                    </SidebarMenuButton>
                )}
            </SidebarMenuItem>
        );
    };

    return (
        <SidebarGroup
            className={`${
                isCompact ? 'px-2 py-1.5' : 'px-3 py-4'
            } group-data-[collapsible=icon]:px-0 flex flex-col flex-1 justify-between`}
        >
            <div>
                {/* Main Navigation Header with Trigger */}
                <div
                    className={`flex items-center justify-between ${
                        isCompact ? 'mb-1' : 'mb-2'
                    } group-data-[collapsible=icon]:justify-center`}
                >
                    <SidebarGroupLabel
                        className={`${
                            isCompact ? 'h-6 text-[9px]' : 'text-[10px]'
                        } font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.15em] px-2 group-data-[collapsible=icon]:hidden`}
                    >
                        Navigation Menu
                    </SidebarGroupLabel>
                    <SidebarTrigger
                        className={`flex-shrink-0 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 ${
                            isCompact ? 'h-6 w-6' : ''
                        }`}
                    />
                </div>

                <div
                    className={`flex flex-col ${
                        isCompact ? 'gap-0.5' : 'gap-1.5'
                    }`}
                >
                    {resolvedGroups.map((group, groupIdx) => (
                        <div
                            key={group.title || groupIdx}
                            className="flex flex-col"
                        >
                            {groupIdx > 0 && (
                                <div
                                    className={`border-t border-slate-200/60 dark:border-slate-800/60 ${
                                        isCompact
                                            ? 'my-0.5 mx-1.5'
                                            : 'my-1 mx-2'
                                    }`}
                                />
                            )}

                            {group.title && (
                                <div
                                    className={`px-2 ${
                                        isCompact ? 'pt-1 pb-0.5' : 'pt-1.5 pb-0.5'
                                    } group-data-[collapsible=icon]:hidden`}
                                >
                                    <span
                                        className={`${
                                            isCompact ? 'text-[8.5px]' : 'text-[9.5px]'
                                        } font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider`}
                                    >
                                        {group.title}
                                    </span>
                                </div>
                            )}

                            <SidebarMenu className={isCompact ? 'gap-0.5' : 'gap-1'}>
                                {group.items.map((item) =>
                                    renderMenuItem(item),
                                )}
                            </SidebarMenu>
                        </div>
                    ))}
                </div>
            </div>

            {supportItems && supportItems.length > 0 && (
                <div className={`mt-auto ${isCompact ? 'pt-1' : 'pt-3'}`}>
                    <div
                        className={`${
                            isCompact ? 'my-1 mx-1' : 'my-2 mx-1'
                        } border-t border-slate-200/60 dark:border-slate-800/60`}
                    />

                    <div
                        className={`${
                            isCompact ? 'mb-0.5' : 'mb-1'
                        } px-2 group-data-[collapsible=icon]:hidden`}
                    >
                        <span
                            className={`${
                                isCompact ? 'text-[8.5px]' : 'text-[9px]'
                            } font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider`}
                        >
                            Support
                        </span>
                    </div>

                    <SidebarMenu className={isCompact ? 'gap-0.5' : 'gap-1'}>
                        {supportItems.map((item) => renderMenuItem(item))}
                    </SidebarMenu>
                </div>
            )}
        </SidebarGroup>
    );
}
