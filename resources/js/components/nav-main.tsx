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

    // Check if any child of a menu item is the current URL, and expand that menu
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
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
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
                                    >
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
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
                                >
                                    <Link href={item.href || '#'} prefetch>
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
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
