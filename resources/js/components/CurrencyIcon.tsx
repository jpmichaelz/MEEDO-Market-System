import React from 'react';

interface PesoSignProps extends React.SVGProps<SVGSVGElement> {
    className?: string;
    size?: number | string;
}

/**
 * Philippine Peso (₱) SVG icon styled to seamlessly match Lucide icons (24x24, 2px stroke).
 */
export function PesoSign({
    className = 'w-4 h-4',
    size = 24,
    ...props
}: PesoSignProps) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            {/* Main P shape */}
            <path d="M7 20V4h6a5 5 0 0 1 0 10H7" />
            {/* Top horizontal crossbar */}
            <path d="M4 8h10" />
            {/* Bottom horizontal crossbar */}
            <path d="M4 11h10" />
        </svg>
    );
}

export default PesoSign;
