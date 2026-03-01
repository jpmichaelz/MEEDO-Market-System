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
import type { NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
        try {
            const saved = localStorage.getItem('sidebar-expanded-items');
            return saved ? new Set(JSON.parse(saved)) : new Set();
        } catch {
            return new Set();
        }
    });

    useEffect(() => {
        localStorage.setItem(
            'sidebar-expanded-items',
            JSON.stringify([...expandedItems]),
        );
    }, [expandedItems]);

    useEffect(() => {
        setExpandedItems((prevExpanded) => {
            const newExpanded = new Set(prevExpanded);
            items.forEach((item) => {
                if (
                    item.children?.some(
                        (child) => child.href && isCurrentUrl(child.href),
                    )
                ) {
                    newExpanded.add(item.title);
                }
            });
            return newExpanded;
        });
    }, [items, isCurrentUrl]);

    const toggleExpanded = (title: string) => {
        setExpandedItems((prev) => {
            const newSet = new Set(prev);
            newSet.has(title) ? newSet.delete(title) : newSet.add(title);
            return newSet;
        });
    };

    return (
        <SidebarGroup className="px-3 py-4 group-data-[collapsible=icon]:px-0">
            <div className="flex items-center justify-between mb-4 group-data-[collapsible=icon]:justify-center">
                <SidebarGroupLabel className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em] px-2 group-data-[collapsible=icon]:hidden">
                    Navigation Menu
                </SidebarGroupLabel>
                <SidebarTrigger className="flex-shrink-0 text-slate-500 hover:text-white" />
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
                        flex items-center rounded-lg transition-all duration-200 w-full
                        ${
                            isActive
                                ? '!bg-blue-600 !text-white shadow-lg shadow-blue-900/30'
                                : 'text-slate-400 hover:bg-blue-600 hover:text-white hover:shadow-md'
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
                                                    className={`text-[10px] mt-1 ${isActive ? 'text-blue-100' : 'text-slate-500'}`}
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
                                        <SidebarMenuSub className="ml-4 border-l border-slate-800 pl-2 mt-1 gap-1 group-data-[collapsible=icon]:hidden">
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
                                                            className={`px-2 py-1 rounded-md text-xs transition-colors ${
                                                                child.href &&
                                                                isCurrentUrl(
                                                                    child.href,
                                                                )
                                                                    ? 'text-blue-400 font-medium'
                                                                    : 'text-slate-500 hover:text-white'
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
                                                    className={`text-[10px] mt-1 ${isActive ? 'text-blue-100' : 'text-slate-500'}`}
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
