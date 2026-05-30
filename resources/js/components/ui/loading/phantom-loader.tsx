import React from 'react';

export interface PhantomLoaderProps {
    isLoading: boolean;
    children: React.ReactNode;
    animation?: 'shimmer' | 'pulse' | 'breathe' | 'solid';
    shimmerDirection?: 'ltr' | 'rtl' | 'ttb' | 'btt';
    shimmerColor?: string;
    backgroundColor?: string;
    duration?: number;
    fallbackRadius?: number;
    stagger?: number;
    reveal?: number;
    count?: number;
    countGap?: number;
    debug?: boolean;
    className?: string;
}

/**
 * PhantomLoader Component
 * Wraps children with <phantom-ui> to automatically generate skeleton loaders.
 * Perfect for zero-maintenance shimmer skeleton loaders based on the actual DOM.
 */
export const PhantomLoader: React.FC<PhantomLoaderProps> = ({
    isLoading,
    children,
    animation = 'shimmer',
    shimmerDirection = 'ltr',
    shimmerColor,
    backgroundColor,
    duration,
    fallbackRadius,
    stagger,
    reveal,
    count,
    countGap,
    debug,
    className,
}) => {
    return (
        <phantom-ui
            loading={isLoading}
            animation={animation}
            shimmer-direction={shimmerDirection}
            shimmer-color={shimmerColor}
            background-color={backgroundColor}
            duration={duration}
            fallback-radius={fallbackRadius}
            stagger={stagger}
            reveal={reveal}
            count={count}
            count-gap={countGap}
            debug={debug}
            className={className}
        >
            {children}
        </phantom-ui>
    );
};
