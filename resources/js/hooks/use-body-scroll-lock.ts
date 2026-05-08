import { useEffect, useRef, useState } from 'react';

// Global state to track multiple scroll lock requests
let scrollLockCount = 0;
const originalBodyStyle: { overflow: string; paddingRight: string } = {
    overflow: '',
    paddingRight: '',
};
let scrollbarWidth = 0;

function getScrollbarWidth(): number {
    if (scrollbarWidth > 0) return scrollbarWidth;

    const outer = document.createElement('div');
    outer.style.visibility = 'hidden';
    outer.style.overflow = 'scroll';
    document.body.appendChild(outer);

    const inner = document.createElement('div');
    outer.appendChild(inner);

    scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
    outer.parentNode?.removeChild(outer);

    return scrollbarWidth;
}

export function useBodyScrollLock(isLocked: boolean) {
    const [isLockedState, setIsLockedState] = useState(isLocked);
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
                
                // Apply scroll lock with compensation
                document.body.style.overflow = 'hidden';
                document.documentElement.style.overflow = 'hidden';
                
                if (width > 0) {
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
            setIsLockedState(true);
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
                    
                    setIsLockedState(false);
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

    return isLockedState;
}
