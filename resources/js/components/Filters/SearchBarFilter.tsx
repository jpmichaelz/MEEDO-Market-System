import { Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Input } from '@/components/ui/input';

interface SearchBarFilterProps<T> {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    items?: T[];
    searchFields?: string[];
    onFilteredItems?: (filteredItems: T[]) => void;
}

export default function SearchBarFilter<T>({
    value,
    onChange,
    placeholder = 'Search...',
    className = '',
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
        <div className={`border-b bg-gray-50/80 px-4 py-3 ${className}`}>
            <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                        placeholder={placeholder}
                        className="pl-10 h-9 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400/20 text-sm"
                        value={localValue}
                        onChange={(e) => handleInputChange(e.target.value)}
                    />
                </div>
            </div>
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
