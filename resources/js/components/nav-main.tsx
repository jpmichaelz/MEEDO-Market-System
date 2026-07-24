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
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { prepareOptimisticNavigation } from '@/lib/optimistic-navigation';
import type { NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
        try {
            const saved = localStorage.getItem('sidebar-expanded-items');
            const initialSet = saved
                ? new Set<string>(JSON.parse(saved))
                : new Set<string>();

            // Auto-expand items that have active children
            items.forEach((item) => {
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

    // Auto-expand when URL changes
    useEffect(() => {
        let changed = false;
        const newExpanded = new Set(expandedItems);

        items.forEach((item) => {
            if (
                item.children?.some(
                    (child) => child.href && isCurrentUrl(child.href),
                ) &&
                !newExpanded.has(item.title)
            ) {
                newExpanded.add(item.title);
                changed = true;
            }
        });

        if (changed) {
            // Defer state update to avoid cascading render warning
            const timer = setTimeout(() => {
                setExpandedItems(newExpanded);
            }, 0);
            return () => clearTimeout(timer);
        }
    }, [isCurrentUrl, items, expandedItems]);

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

    return (
        <SidebarGroup className="px-3 py-4 group-data-[collapsible=icon]:px-0">
            <div className="flex items-center justify-between mb-4 group-data-[collapsible=icon]:justify-center">
                <SidebarGroupLabel className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.15em] px-2 group-data-[collapsible=icon]:hidden">
                    Navigation Menu
                </SidebarGroupLabel>
                <SidebarTrigger className="flex-shrink-0 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400" />
            </div>

            <SidebarMenu className="gap-1.5">
                {items.map((item) => {
                    const hasChildren =
                        item.children && item.children.length > 0;
                    const isExpanded = expandedItems.has(item.title);
                    const isActive = item.href
                        ? isCurrentUrl(item.href)
                        : false;

                    const buttonClasses = `
                        flex items-center rounded-lg transition-all duration-200 w-full relative overflow-hidden
                        ${
                            isActive
                                ? '!bg-blue-600 !text-white shadow-lg shadow-blue-500/25 border border-blue-500/20'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-md hover:scale-[1.02] border border-transparent hover:border-blue-200 dark:hover:border-blue-800'
                        }
                        /* When collapsed: force center, remove padding, remove gap to prevent off-center icons */
                        group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:gap-0
                        /* When expanded: standard padding and gap */
                        group-data-[state=open]:px-3 group-data-[state=open]:py-2 group-data-[state=open]:gap-2
                        px-3 py-2 gap-2
                    `;

                    return (
                        <SidebarMenuItem key={item.title}>
                            {hasChildren ? (
                                <>
                                    <SidebarMenuButton
                                        onClick={() =>
                                            toggleExpanded(item.title)
                                        }
                                        isActive={isActive}
                                        tooltip={{ children: item.title }}
                                        className={buttonClasses}
                                    >
                                        {item.icon && (
                                            <item.icon className="h-5 w-5 shrink-0" />
                                        )}
                                        <div className="flex flex-col leading-tight text-left group-data-[collapsible=icon]:hidden">
                                            <span className="font-semibold text-xs leading-none">
                                                {item.title}
                                            </span>
                                            {item.description && (
                                                <span
                                                    className={`text-[10px] mt-1 ${isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}
                                                >
                                                    {item.description}
                                                </span>
                                            )}
                                        </div>
                                        <div className="ml-auto group-data-[collapsible=icon]:hidden">
                                            {isExpanded ? (
                                                <ChevronDown className="h-3 w-3" />
                                            ) : (
                                                <ChevronRight className="h-3 w-3" />
                                            )}
                                        </div>
                                    </SidebarMenuButton>

                                    {isExpanded && (
                                        <SidebarMenuSub className="ml-4 border-l border-blue-200 dark:border-blue-800 pl-2 mt-1 gap-1 group-data-[collapsible=icon]:hidden">
                                            {item.children?.map((child) => (
                                                <SidebarMenuSubItem
                                                    key={child.title}
                                                >
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        isActive={
                                                            child.href
                                                                ? isCurrentUrl(
                                                                      child.href,
                                                                  )
                                                                : false
                                                        }
                                                    >
                                                        <Link
                                                            href={
                                                                child.href ||
                                                                '#'
                                                            }
                                                            prefetch={['click']}
                                                            onMouseDown={() =>
                                                                prepareOptimisticNavigation(
                                                                    child.href,
                                                                )
                                                            }
                                                            className={`px-2 py-1 rounded-md text-xs transition-all duration-200 ${
                                                                child.href &&
                                                                isCurrentUrl(
                                                                    child.href,
                                                                )
                                                                    ? 'text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                                                                    : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                                                            }`}
                                                        >
                                                            {child.title}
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
                                    tooltip={{ children: item.title }}
                                    className={buttonClasses}
                                >
                                    <Link
                                        href={item.href || '#'}
                                        prefetch={['click']}
                                        onMouseDown={() =>
                                            prepareOptimisticNavigation(
                                                item.href,
                                            )
                                        }
                                        className="flex items-center w-full justify-start group-data-[collapsible=icon]:justify-center"
                                    >
                                        {item.icon && (
                                            <item.icon className="h-5 w-5 shrink-0" />
                                        )}
                                        <div className="flex flex-col ml-2 leading-tight text-left group-data-[collapsible=icon]:hidden">
                                            <span className="font-semibold text-xs leading-none">
                                                {item.title}
                                            </span>
                                            {item.description && (
                                                <span
                                                    className={`text-[10px] mt-1 ${isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}
                                                >
                                                    {item.description}
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                </SidebarMenuButton>
                            )}
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
