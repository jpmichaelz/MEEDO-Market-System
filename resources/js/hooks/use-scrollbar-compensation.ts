import { useEffect, useRef, useState } from 'react';

interface ScrollbarCompensationOptions {
    disabled?: boolean;
}

export function useScrollbarCompensation(isOpen: boolean, options: ScrollbarCompensationOptions = {}) {
    const { disabled = false } = options;
    const originalPaddingRef = useRef<string>('');
    const originalOverflowRef = useRef<string>('');
    const scrollbarWidthRef = useRef<number>(0);
    const [scrollbarWidth, setScrollbarWidth] = useState<number>(0);

    useEffect(() => {
        if (disabled) return;

        // Calculate scrollbar width once
        if (scrollbarWidthRef.current === 0) {
            const outer = document.createElement('div');
            outer.style.visibility = 'hidden';
            outer.style.overflow = 'scroll';
            document.body.appendChild(outer);

            const inner = document.createElement('div');
            outer.appendChild(inner);

            scrollbarWidthRef.current = outer.offsetWidth - inner.offsetWidth;
            setScrollbarWidth(scrollbarWidthRef.current);
            outer.parentNode?.removeChild(outer);
        }

        if (isOpen) {
            // Store original values
            originalOverflowRef.current = document.body.style.overflow || '';
            originalPaddingRef.current = document.body.style.paddingRight || '';

            // Apply overflow hidden and compensation padding
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';

            if (scrollbarWidthRef.current > 0) {
                document.body.style.paddingRight = `${scrollbarWidthRef.current}px`;
                
                // Also update fixed elements to compensate
                const fixedElements = document.querySelectorAll('[data-fixed-compensate]');
                fixedElements.forEach((element) => {
                    const el = element as HTMLElement;
                    const currentRight = el.style.right || '0';
                    el.style.right = `${(parseFloat(currentRight) || 0) + scrollbarWidthRef.current}px`;
                });
            }
        } else {
            // Restore original values
            document.body.style.overflow = originalOverflowRef.current;
            document.documentElement.style.overflow = originalOverflowRef.current;
            document.body.style.paddingRight = originalPaddingRef.current;

            // Restore fixed elements
            const fixedElements = document.querySelectorAll('[data-fixed-compensate]');
            fixedElements.forEach((element) => {
                const el = element as HTMLElement;
                el.style.right = '';
            });
        }

        // Cleanup on unmount
        return () => {
            document.body.style.overflow = originalOverflowRef.current;
            document.documentElement.style.overflow = originalOverflowRef.current;
            document.body.style.paddingRight = originalPaddingRef.current;

            const fixedElements = document.querySelectorAll('[data-fixed-compensate]');
            fixedElements.forEach((element) => {
                const el = element as HTMLElement;
                el.style.right = '';
            });
        };
    }, [isOpen, disabled]);

    return scrollbarWidth;
}
