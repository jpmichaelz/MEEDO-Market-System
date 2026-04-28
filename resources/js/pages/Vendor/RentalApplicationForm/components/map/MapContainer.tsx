import type { ReactNode } from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';

interface MapContainerProps {
    children: ReactNode;
    onTransform?: (scale: number) => void;
    minScale?: number;
    maxScale?: number;
    initialScale?: number;
    wheelStep?: number;
    className?: string;
}

export default function MapContainer({
    children,
    onTransform,
    minScale = 0.5,
    maxScale = 3.5,
    initialScale = 1,
    wheelStep = 0.12,
}: MapContainerProps) {
    return (
        <TransformWrapper
            minScale={minScale}
            maxScale={maxScale}
            initialScale={initialScale}
            wheel={{ step: wheelStep }}
            doubleClick={{ disabled: true }}
            panning={{ velocityDisabled: true }}
            onTransformed={(_ref, state) => onTransform?.(state.scale)}
        >
            <TransformComponent
                wrapperStyle={{
                    width: '100%',
                    height: '100%',
                }}
                contentStyle={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                }}
            >
                {children}
            </TransformComponent>
        </TransformWrapper>
    );
}
