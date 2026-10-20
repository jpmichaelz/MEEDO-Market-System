import React from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';

// Generic interfaces for the mobile table component
export interface MobileTableField<T = any> {
    key: string;
    label: string;
    render?: (value: unknown, item: T) => React.ReactNode;
    className?: string;
}

export interface MobileTableAction<T = any> {
    key: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: (item: T, event?: React.MouseEvent) => void;
    variant?: 'ghost' | 'destructive' | 'default';
    className?: string;
    show?: (item: T) => boolean;
}

export interface MobileTableStatus<T = any> {
    key: string;
    label: string;
    type?: 'text' | 'switch' | 'badge';
    onToggle?: (item: T, checked: boolean) => void;
    isDisabled?: (item: T) => boolean;
    renderValue?: (value: unknown, item: T) => React.ReactNode;
}

export interface MobileViewTableProps<T = any> {
    data: T[];
    selectedItems?: Set<string | number>;
    onSelectionChange?: (selectedItems: Set<string | number>) => void;
    enableSelection?: boolean;
    getId: (item: T) => string | number;
    getInitials: (firstName: string, lastName: string) => string;
    fields: MobileTableField<T>[];
    actions: MobileTableAction<T>[];
    statusFields?: MobileTableStatus<T>[];
    bulkActionsComponent?: React.ComponentType<{
        selectedRows: T[];
        onClearSelection: () => void;
    }>;
    getItemName: (item: T) => string;
    getItemSubtitle?: (item: T) => string;
    className?: string;
    loading?: boolean;
    onRowClick?: (item: T) => void;
}

export function MobileViewTable<T extends object = any>({
    data,
    selectedItems = new Set(),
    onSelectionChange,
    enableSelection = true,
    getId,
    getInitials,
    fields,
    actions,
    statusFields = [],
    bulkActionsComponent: BulkActionsComponent,
    getItemName,
    getItemSubtitle,
    className = '',
    onRowClick,
}: MobileViewTableProps<T>) {

    const renderFieldValue = (field: MobileTableField<T>, item: T) => {
        const value = (item as Record<string, unknown>)[field.key];
        if (field.render) {
            return field.render(value, item);
        }
        return String(value || 'N/A');
    };

    return (
        <div className={`md:hidden ${className}`}>
            {/* Mobile Bulk Actions */}
            {enableSelection && selectedItems.size > 0 && BulkActionsComponent && (
                <div className="mb-4 flex items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-xl border border-blue-200/50 dark:border-blue-700/30 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white text-sm font-semibold">
                            {selectedItems.size}
                        </div>
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            {selectedItems.size} {selectedItems.size === 1 ? 'item' : 'items'} selected
                        </span>
                    </div>
                    <div className="flex-1" />
                    <BulkActionsComponent
                        selectedRows={data.filter(item => selectedItems.has(getId(item)))}
                        onClearSelection={() => onSelectionChange?.(new Set())}
                    />
                </div>
            )}

            {/* Mobile Select All */}
            {enableSelection && (
                <div className="mb-2.5 flex items-center gap-2 px-3 sm:px-4">
                    <Checkbox
                        checked={selectedItems.size === data.length && data.length > 0}
                        onCheckedChange={(checked) => {
                            if (checked) {
                                onSelectionChange?.(new Set(data.map(getId)));
                            } else {
                                onSelectionChange?.(new Set());
                            }
                        }}
                        aria-label="Select all items"
                        className="w-3.5 h-3.5"
                    />
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Select All</span>
                </div>
            )}

            <div className="p-2.5 sm:p-3.5 space-y-2.5 sm:space-y-3">
                {data.map((item) => {
                    const id = getId(item);
                    const isSelected = selectedItems.has(id);
                    const itemName = getItemName(item);
                    const itemSubtitle = getItemSubtitle?.(item);

                    return (
                        <div
                            key={id}
                            onClick={() => onRowClick?.(item)}
                            className={`group rounded-xl p-3.5 space-y-2.5 shadow-xs transition-all duration-200 border-2 border-blue-300 dark:border-blue-700/80 border-l-[4px] ${onRowClick ? 'cursor-pointer' : ''}
                            ${isSelected
                                    ? 'ring-2 ring-blue-500/50 bg-blue-50/80 dark:bg-blue-950/50 border-l-blue-600 border-blue-400 dark:border-blue-600'
                                    : 'bg-white dark:bg-zinc-900 border-l-blue-600 dark:border-l-blue-400 hover:shadow-md hover:-translate-y-0.5 hover:border-blue-400 dark:hover:border-blue-600'
                                }`}
                        >
                            {/* Header with Checkbox, ID, Name, and Actions */}
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                                    {enableSelection && (
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <Checkbox
                                                checked={isSelected}
                                                onCheckedChange={(checked) => {
                                                    const newSelected = new Set(selectedItems);
                                                    if (checked) {
                                                        newSelected.add(id);
                                                    } else {
                                                        newSelected.delete(id);
                                                    }
                                                    onSelectionChange?.(newSelected);
                                                }}
                                                aria-label={`Select item ${id}`}
                                                className="w-3.5 h-3.5"
                                            />
                                        </div>
                                    )}
                                    <span className="text-[10px] sm:text-xs font-mono text-muted-foreground shrink-0">
                                        #{id}
                                    </span>
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Avatar className="h-7 w-7 shrink-0 border border-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900 transition-all duration-200 group-hover:scale-105">
                                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white text-[10px] font-semibold">
                                                {getInitials(
                                                    String(((item as Record<string, unknown>).vendor as Record<string, unknown>)?.first_name || (item as Record<string, unknown>).first_name || ''),
                                                    String(((item as Record<string, unknown>).vendor as Record<string, unknown>)?.last_name || (item as Record<string, unknown>).last_name || '')
                                                )}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <div className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                                                {itemName}
                                            </div>
                                            {itemSubtitle && (
                                                <div className="text-[10px] sm:text-xs text-muted-foreground truncate">
                                                    {itemSubtitle}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                                    {actions.map((action) => {
                                        if (action.show && !action.show(item)) {
                                            return null;
                                        }
                                        const Icon = action.icon;
                                        return (
                                            <Button
                                                key={action.key}
                                                aria-label={action.label || action.key}
                                                variant={action.variant || 'ghost'}
                                                size="icon"
                                                className={`h-7 w-7 ${action.className || ''}`}
                                                onClick={(e) => action.onClick(item, e)}
                                            >
                                                <Icon className="h-3.5 w-3.5" />
                                            </Button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Fields */}
                            {fields.length > 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                    {fields.map((field) => (
                                        <div key={field.key} className={field.className}>
                                            <span className="text-[10px] sm:text-[11px] font-medium text-muted-foreground block mb-0.5">
                                                {field.label}
                                            </span>
                                            <span className="text-slate-900 dark:text-slate-100 text-xs">
                                                {renderFieldValue(field, item)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Status Fields */}
                            {statusFields.length > 0 && (
                                <div 
                                    className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="flex items-center gap-4">
                                        {statusFields.map((statusField) => {
                                            const value = (item as Record<string, unknown>)[statusField.key];
                                            return (
                                                <div key={statusField.key}>
                                                    <span className="text-xs font-medium text-muted-foreground block mb-1">
                                                        {statusField.label}
                                                    </span>
                                                    {statusField.type === 'switch' ? (
                                                        <Switch
                                                            aria-label={`${statusField.label} for ${itemName}`}
                                                            checked={value === true || value === 'approved'}
                                                            disabled={statusField.isDisabled ? statusField.isDisabled(item) : false}
                                                            onCheckedChange={(checked: boolean) => {
                                                                if (statusField.onToggle) {
                                                                    statusField.onToggle(item, checked);
                                                                }
                                                            }}
                                                            size="sm"
                                                            className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-500 scale-75 disabled:cursor-not-allowed"
                                                        />
                                                    ) : statusField.renderValue ? (
                                                        statusField.renderValue(value, item)
                                                    ) : (
                                                        <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                                                            {String(value ?? 'N/A')}
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
