import React from 'react';

interface MapFloorPlanProps {
    svgPath: string;
    onLoad?: (e: React.SyntheticEvent<HTMLObjectElement>) => void;
    className?: string;
}

export default function MapFloorPlan({
    svgPath,
    onLoad,
    className = '',
}: MapFloorPlanProps) {
    return (
        <object
            data={svgPath}
            type="image/svg+xml"
            className={`w-full h-full object-contain select-none ${className}`}
            onLoad={onLoad}
            style={{ pointerEvents: 'all' }}
        />
    );
}
