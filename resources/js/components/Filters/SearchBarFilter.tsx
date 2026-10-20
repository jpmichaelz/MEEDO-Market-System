import { Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Input } from '@/components/ui/input';

interface SearchBarFilterProps<T> {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    inputClassName?: string;
    items?: T[];
    searchFields?: string[];
    onFilteredItems?: (filteredItems: T[]) => void;
}

export default function SearchBarFilter<T>({
    value,
    onChange,
    placeholder = 'Search...',
    className = '',
    inputClassName = '',
    items = [],
    searchFields = [],
    onFilteredItems,
}: SearchBarFilterProps<T>) {
    const [localValue, setLocalValue] = useState(value);
    const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const previousFilteredItemsRef = useRef<T[]>(items);

    // Sync local value with prop value
    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    // Debounced search function
    const debouncedSearch = useCallback(
        (searchTerm: string) => {
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }

            debounceTimeoutRef.current = setTimeout(() => {
                if (
                    !searchTerm.trim() ||
                    items.length === 0 ||
                    searchFields.length === 0
                ) {
                    if (previousFilteredItemsRef.current !== items) {
                        previousFilteredItemsRef.current = items;
                        onFilteredItems?.(items);
                    }
                    return;
                }

                const lowerSearchTerm = searchTerm.toLowerCase();
                const filtered = items.filter((item) => {
                    return searchFields.some((field) => {
                        const fieldValue = getNestedValue(item, field);
                        return fieldValue
                            ?.toString()
                            .toLowerCase()
                            .includes(lowerSearchTerm);
                    });
                });

                // Only update if results actually changed
                if (
                    JSON.stringify(filtered) !==
                    JSON.stringify(previousFilteredItemsRef.current)
                ) {
                    previousFilteredItemsRef.current = filtered;
                    onFilteredItems?.(filtered);
                }
            }, 300); // 300ms debounce delay
        },
        [items, searchFields, onFilteredItems],
    );

    // Handle input change with debouncing
    const handleInputChange = useCallback(
        (newValue: string) => {
            setLocalValue(newValue);
            onChange(newValue);
            debouncedSearch(newValue);
        },
        [onChange, debouncedSearch],
    );

    // Cleanup debounce timeout on unmount
    useEffect(() => {
        return () => {
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }
        };
    }, []);

    // Initial search when component mounts or items change
    useEffect(() => {
        if (value) {
            debouncedSearch(value);
        } else {
            previousFilteredItemsRef.current = items;
            onFilteredItems?.(items);
        }
    }, [items, value, debouncedSearch, onFilteredItems]);

    return (
        <div className={`relative flex-1 min-w-0 ${className}`}>
            <Search
                className={`absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10 ${inputClassName.includes('h-7') || inputClassName.includes('h-8') ? 'h-3.5 w-3.5' : 'h-4 w-4'}`}
            />
            <Input
                placeholder={placeholder}
                className={`pl-10 h-9 sm:h-10 bg-white dark:bg-gray-800 border-slate-400 dark:border-slate-500 focus:border-blue-500 focus:ring-blue-500/20 text-sm w-full ${inputClassName}`}
                value={localValue}
                onChange={(e) => handleInputChange(e.target.value)}
            />
        </div>
    );
}

// Helper function to get nested object values
function getNestedValue(obj: unknown, path: string): unknown {
    return path.split('.').reduce((current: unknown, key: string) => {
        if (current && typeof current === 'object' && key in current) {
            return (current as Record<string, unknown>)[key];
        }
        return null;
    }, obj);
}
