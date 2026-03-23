import type { ComponentPropsWithoutRef } from 'react';

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { toUrl } from '@/lib/utils';
import type { NavItem } from '@/types';

export function NavFooter({
    items,
    className,
    ...props
}: ComponentPropsWithoutRef<typeof SidebarGroup> & {
    items: NavItem[];
}) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup
            {...props}
            className={`px-3 py-2 group-data-[collapsible=icon]:px-0 ${className || ''}`}
        >
            <SidebarGroupContent>
                <SidebarMenu className="gap-1.5">
                    {items.map((item) => {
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
                                <SidebarMenuButton
                                    asChild
                                    isActive={isActive}
                                    tooltip={{ children: item.title }}
                                    className={buttonClasses}
                                >
                                    <a
                                        href={toUrl(item.href || '')}
                                        target="_blank"
                                        rel="noopener noreferrer"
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
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
