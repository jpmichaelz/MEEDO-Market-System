import { useEffect, useRef } from 'react';

// Global state to track multiple scroll lock requests
let scrollLockCount = 0;
const originalBodyStyle: { overflow: string; paddingRight: string } = {
    overflow: '',
    paddingRight: '',
};
let scrollbarWidth: number | null = null;

function getScrollbarWidth(): number {
    if (scrollbarWidth !== null) return scrollbarWidth;
    if (typeof window === 'undefined' || typeof document === 'undefined') return 0;

    // Fast measurement without DOM thrashing
    const measured = window.innerWidth - document.documentElement.clientWidth;
    if (measured >= 0) {
        scrollbarWidth = measured;
        return scrollbarWidth;
    }

    scrollbarWidth = 0;
    return scrollbarWidth;
}

export function useBodyScrollLock(isLocked: boolean): boolean {
    const lockIdRef = useRef<number>(0);

    useEffect(() => {
        lockIdRef.current += 1;
        const currentLockId = lockIdRef.current;

        if (isLocked) {
            // First lock - store original styles and calculate scrollbar width
            if (scrollLockCount === 0) {
                originalBodyStyle.overflow = document.body.style.overflow || '';
                originalBodyStyle.paddingRight = document.body.style.paddingRight || '';

                const width = getScrollbarWidth();

                // Apply scroll lock to body
                document.body.style.overflow = 'hidden';

                // Only lock documentElement and apply padding compensation if there is an actual scrollbar (desktop)
                // This prevents mobile browsers from freezing the viewport or triggering full-page reflow
                if (width > 0) {
                    document.documentElement.style.overflow = 'hidden';
                    document.body.style.paddingRight = `${width}px`;

                    // Compensate fixed elements
                    const fixedElements = document.querySelectorAll('[data-fixed-compensate="true"]');
                    fixedElements.forEach((element) => {
                        const el = element as HTMLElement;
                        const currentRight = window.getComputedStyle(el).right;
                        const currentRightValue = parseFloat(currentRight) || 0;
                        el.style.right = `${currentRightValue + width}px`;
                    });
                }
            }

            scrollLockCount++;
        } else {
            // Only unlock if this is the last lock
            if (scrollLockCount > 0 && lockIdRef.current === currentLockId) {
                scrollLockCount--;

                if (scrollLockCount === 0) {
                    // Restore original styles
                    document.body.style.overflow = originalBodyStyle.overflow;
                    document.documentElement.style.overflow = originalBodyStyle.overflow;
                    document.body.style.paddingRight = originalBodyStyle.paddingRight;

                    // Restore fixed elements
                    const fixedElements = document.querySelectorAll('[data-fixed-compensate="true"]');
                    fixedElements.forEach((element) => {
                        const el = element as HTMLElement;
                        el.style.right = '';
                    });
                }
            }
        }

        // Cleanup on unmount
        return () => {
            if (scrollLockCount > 0) {
                scrollLockCount--;

                if (scrollLockCount === 0) {
                    // Restore original styles
                    document.body.style.overflow = originalBodyStyle.overflow;
                    document.documentElement.style.overflow = originalBodyStyle.overflow;
                    document.body.style.paddingRight = originalBodyStyle.paddingRight;

                    // Restore fixed elements
                    const fixedElements = document.querySelectorAll('[data-fixed-compensate="true"]');
                    fixedElements.forEach((element) => {
                        const el = element as HTMLElement;
                        el.style.right = '';
                    });
                }
            }
        };
    }, [isLocked]);

    return isLocked;
}
