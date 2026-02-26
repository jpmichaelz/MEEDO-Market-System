import { Link } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    // Initialize expanded state from localStorage
    const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
        try {
            const saved = localStorage.getItem('sidebar-expanded-items');
            return saved ? new Set(JSON.parse(saved)) : new Set();
        } catch {
            return new Set();
        }
    });

    // Save to localStorage whenever expandedItems changes
    useEffect(() => {
        localStorage.setItem(
            'sidebar-expanded-items',
            JSON.stringify([...expandedItems]),
        );
    }, [expandedItems]);

    // Check if any child of a menu item is current URL, and expand that menu
    useEffect(() => {
        setExpandedItems((prevExpanded) => {
            const newExpanded = new Set(prevExpanded); // Start with current expanded items

            items.forEach((item) => {
                if (item.children && item.children.length > 0) {
                    const hasActiveChild = item.children.some(
                        (child) => child.href && isCurrentUrl(child.href),
                    );
                    if (hasActiveChild) {
                        newExpanded.add(item.title);
                    }
                }
            });

            return newExpanded;
        });
    }, [items, isCurrentUrl]);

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
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel className="text-gray-400 text-xs font-semibold uppercase tracking-wider">
                PLATFORM
            </SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => {
                    const hasChildren =
                        item.children && item.children.length > 0;
                    const isExpanded = expandedItems.has(item.title);
                    const isActive = item.href
                        ? isCurrentUrl(item.href)
                        : false;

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
                                        className={`
                                            ${
                                                isActive
                                                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                                                    : 'text-gray-300 hover:text-white hover:bg-gray-800'
                                            }
                                            transition-all duration-200 rounded-lg px-3 py-2 mb-1
                                        `}
                                    >
                                        {item.icon && (
                                            <item.icon className="h-5 w-5" />
                                        )}
                                        <div className="flex-1 text-left">
                                            <div className="font-semibold">
                                                {item.title}
                                            </div>
                                            {item.description && (
                                                <div
                                                    className={`text-xs ${isActive ? 'text-green-100' : 'text-gray-500'} mt-0.5`}
                                                >
                                                    {item.description}
                                                </div>
                                            )}
                                        </div>
                                        {isExpanded ? (
                                            <ChevronDown className="ml-auto h-4 w-4" />
                                        ) : (
                                            <ChevronRight className="ml-auto h-4 w-4" />
                                        )}
                                    </SidebarMenuButton>
                                    {isExpanded && (
                                        <SidebarMenuSub>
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
                                                        className={`
                                                            ${
                                                                child.href &&
                                                                isCurrentUrl(
                                                                    child.href,
                                                                )
                                                                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                                                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                                            }
                                                            transition-all duration-200 rounded-md
                                                        `}
                                                    >
                                                        <Link
                                                            href={
                                                                child.href ||
                                                                '#'
                                                            }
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
                                    className={`
                                        ${
                                            isActive
                                                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                                                : 'text-gray-300 hover:text-white hover:bg-gray-800'
                                        }
                                        transition-all duration-200 rounded-lg px-3 py-2 mb-1
                                    `}
                                >
                                    <Link href={item.href || '#'} prefetch>
                                        {item.icon && (
                                            <item.icon className="h-5 w-5" />
                                        )}
                                        <div className="flex-1 text-left">
                                            <div className="font-semibold">
                                                {item.title}
                                            </div>
                                            {item.description && (
                                                <div
                                                    className={`text-xs ${isActive ? 'text-green-100' : 'text-gray-500'} mt-0.5`}
                                                >
                                                    {item.description}
                                                </div>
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
