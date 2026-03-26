import { Head, router } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    TransformComponent,
    TransformWrapper,
    useControls,
} from 'react-zoom-pan-pinch';
import { route } from 'ziggy-js';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

// ── Constants ────────────────────────────────────────────────────────────────
const MODAL_WIDTH = 320;
const MODAL_HEIGHT = 280;
const MODAL_OFFSET = 12;

// ── Types ────────────────────────────────────────────────────────────────────
interface InitializableSVGDocument extends Document {
    _initialized?: boolean;
}

interface Stall {
    id: number;
    stall_number: string;
    status: string;
    vendor?: string;
    vendor_user_id?: number;
    rental_rate?: number;
    establishment: string;
    gym_id: string;
}

interface StallMapsProps {
    stalls: Stall[];
}

interface MarkerPosition {
    x: number; // center-x of stall in SVG content coordinates
    y: number; // top-y of stall in SVG content coordinates
}

// ── Stall status color map ───────────────────────────────────────────────────
const STATUS_COLORS: Record<
    string,
    { fill: string; stroke: string; opacity: string }
> = {
    occupied: { fill: '#dc2626', stroke: '#991b1b', opacity: '0.7' },
    reserved: { fill: '#f59e0b', stroke: '#d97706', opacity: '0.8' },
    maintenance: { fill: '#6b7280', stroke: '#374151', opacity: '0.5' },
    available: { fill: '#22c55e', stroke: '#16a34a', opacity: '1' },
};

const getStallColors = (status: string, isOccupied: boolean) =>
    STATUS_COLORS[isOccupied ? 'occupied' : status] ?? STATUS_COLORS.available;

const applyStallStyling = (
    el: Element,
    colors: { fill: string; stroke: string; opacity: string },
) => {
    const h = el as HTMLElement;
    h.style.setProperty('fill', colors.fill, 'important');
    h.style.setProperty('stroke', colors.stroke, 'important');
    h.style.strokeWidth = '2';
    h.style.opacity = colors.opacity;
};

// ── Map marker SVG ───────────────────────────────────────────────────────────
// Replace the inner SVG with your own icon — keep the wrapper div styles intact
function MapMarker() {
    return (
        <svg
            width="32"
            height="42"
            viewBox="0 0 32 42"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {/* Pin body */}
            <path
                d="M16 0C7.163 0 0 7.163 0 16C0 24.837 16 42 16 42C16 42 32 24.837 32 16C32 7.163 24.837 0 16 0Z"
                fill="#2563eb"
            />
            {/* White inner circle */}
            <circle cx="16" cy="16" r="7" fill="white" />
        </svg>
    );
}

// ── Legend items ─────────────────────────────────────────────────────────────
const LEGEND = [
    { color: '#22c55e', border: '#16a34a', label: 'Available' },
    { color: '#dc2626', border: '#991b1b', label: 'Occupied' },
    { color: '#f59e0b', border: '#d97706', label: 'Reserved' },
    { color: '#6b7280', border: '#374151', label: 'Maintenance' },
];

// ── ZoomControls — must be a child of TransformWrapper ───────────────────────
function ZoomControls({ scale }: { scale: number }) {
    const { zoomIn, zoomOut, resetTransform } = useControls();

    return (
        <>
            <div className="absolute top-4 right-4 z-30 flex flex-col bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-md border border-slate-200/50 dark:border-gray-700/50 overflow-hidden backdrop-blur-sm transition-colors duration-300">
                <button
                    onClick={() => zoomIn()}
                    className="p-2 hover:bg-slate-200/50 dark:hover:bg-gray-700/50 transition-colors border-b border-slate-200/50 dark:border-gray-700/50 transition-colors duration-200"
                    title="Zoom in"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                    </svg>
                </button>
                <button
                    onClick={() => zoomOut()}
                    className="p-2 hover:bg-slate-200/50 dark:hover:bg-gray-700/50 transition-colors border-b border-slate-200/50 dark:border-gray-700/50 transition-colors duration-200"
                    title="Zoom out"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M20 12H4"
                        />
                    </svg>
                </button>
                <button
                    onClick={() => resetTransform()}
                    className="p-2.5 hover:bg-slate-200/50 dark:hover:bg-gray-700/50 transition-colors transition-colors duration-200"
                    title="Reset view"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                    </svg>
                </button>
            </div>

            <div className="absolute top-4 left-4 z-30 bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-md border border-slate-200/50 dark:border-gray-700/50 px-3 py-2 text-xs font-medium text-gray-700 backdrop-blur-sm transition-colors duration-300">
                Zoom: {Math.round(scale * 100)}%
            </div>
        </>
    );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function StallMap({ stalls: initialStalls }: StallMapsProps) {
    const [selectedStall, setSelectedStall] = useState<string | null>(null);
    const [occupiedStalls, setOccupiedStalls] = useState<string[]>([]);
    const [modalPos, setModalPos] = useState({ x: 0, y: 0 });
    const [markerPos, setMarkerPos] = useState<MarkerPosition | null>(null);
    const [currentScale, setCurrentScale] = useState(1);
    const [containerSize, setContainerSize] = useState({ w: 800, h: 600 });

    const mapRef = useRef<HTMLDivElement>(null);
    const svgElementsRef = useRef<Map<string, Element>>(new Map());

    // Track map container size for edge-aware modal positioning
    useEffect(() => {
        const el = mapRef.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => {
            if (entry)
                setContainerSize({
                    w: entry.contentRect.width,
                    h: entry.contentRect.height,
                });
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // ── Data ──
    const stallMap = useMemo(() => {
        const map = new Map<string, Stall>();
        initialStalls.forEach((s) => map.set(s.gym_id, s));
        return map;
    }, [initialStalls]);

    const occupiedSet = useMemo(
        () => new Set(occupiedStalls),
        [occupiedStalls],
    );

    useEffect(() => {
        fetch('/api/stalls/occupied')
            .then((r) => r.json())
            .then((data) => {
                const ids = (Object.values(data) as { gym_id: string }[]).map(
                    (s) => s.gym_id,
                );
                setOccupiedStalls(ids);
            })
            .catch(console.error);
    }, []);

    // Re-color stalls when occupied list changes
    useEffect(() => {
        svgElementsRef.current.forEach((el, id) => {
            const rect = el.querySelector('rect');
            if (!rect) return;
            const stallData = stallMap.get(id);
            applyStallStyling(
                rect,
                getStallColors(
                    stallData?.status ?? 'available',
                    occupiedSet.has(id),
                ),
            );
        });
    }, [occupiedSet, stallMap]);

    // ── Modal position — edge-aware, uses container state not ref ──
    const computedModalStyle = useMemo(() => {
        const flipX = modalPos.x + MODAL_WIDTH + MODAL_OFFSET > containerSize.w;
        const flipY =
            modalPos.y + MODAL_HEIGHT + MODAL_OFFSET > containerSize.h;
        return {
            left: flipX
                ? modalPos.x - MODAL_WIDTH - MODAL_OFFSET
                : modalPos.x + MODAL_OFFSET,
            top: flipY
                ? modalPos.y - MODAL_HEIGHT - MODAL_OFFSET
                : modalPos.y + MODAL_OFFSET,
        };
    }, [modalPos, containerSize]);

    // ── Clear selection helper ──
    const clearSelection = useCallback(() => {
        setSelectedStall(null);
        setMarkerPos(null);
    }, []);

    // ── SVG load & click setup ──
    const handleSvgLoad = useCallback(
        (e: React.SyntheticEvent<HTMLObjectElement>) => {
            const svgDoc = (e.target as HTMLObjectElement)
                .contentDocument as InitializableSVGDocument | null;
            if (!svgDoc || svgDoc._initialized) return;
            svgDoc._initialized = true;

            svgDoc.addEventListener('click', (event) => {
                event.stopPropagation();
                const cellElement = (event.target as SVGElement).closest(
                    '[data-cell-id^="gym_"]',
                );

                if (!cellElement) {
                    clearSelection();
                    return;
                }

                const dataCellId = cellElement.getAttribute('data-cell-id');
                if (!dataCellId) return;

                const svgObject = mapRef.current?.querySelector('object');
                const objectRect = svgObject?.getBoundingClientRect();
                const stallRect = cellElement.getBoundingClientRect();
                const mapRect = mapRef.current?.getBoundingClientRect();

                if (objectRect && mapRect) {
                    // ── Modal position (container-local, for the absolute-positioned modal) ──
                    // Align modal with the top of the map marker (stall top)
                    setModalPos({
                        x:
                            objectRect.left +
                            stallRect.left +
                            stallRect.width / 2 -
                            mapRect.left,
                        y: objectRect.top + stallRect.top - mapRect.top,
                    });

                    // ── Marker position (SVG-content-local, for the TransformComponent overlay) ──
                    // stallRect inside the <object> doc is already in the SVG viewport's coordinate space,
                    // which matches TransformComponent's content coordinate space exactly.
                    setMarkerPos({
                        x: stallRect.left + stallRect.width / 2,
                        y: stallRect.top,
                    });
                }

                setSelectedStall(dataCellId);
            });

            // Cache + color all stall elements
            svgElementsRef.current.clear();
            svgDoc.querySelectorAll('[data-cell-id^="gym_"]').forEach((el) => {
                const id = el.getAttribute('data-cell-id');
                if (!id) return;
                svgElementsRef.current.set(id, el);
                (el as HTMLElement).style.cursor = 'pointer';
                const rect = el.querySelector('rect');
                if (rect) {
                    applyStallStyling(
                        rect,
                        getStallColors(
                            stallMap.get(id)?.status ?? 'available',
                            occupiedSet.has(id),
                        ),
                    );
                }
            });
        },
        [stallMap, occupiedSet, clearSelection],
    );

    const stall = selectedStall ? stallMap.get(selectedStall) : null;

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <AppSidebarLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Market Supervisor', href: '/market-supervisor' },
                { title: 'Stall Mapping', href: '#' },
            ]}
        >
            <Head title="Stall Mapping" />

            <div className="p-3 md:p-4 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 overflow-hidden backdrop-blur-sm transition-colors duration-300">
                    <div className="p-2 border-b border-blue-200/50 dark:border-blue-500/20 transition-colors duration-300">
                        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Public Gymnasium Floor Plan
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Interactive stall mapping view — click stalls for
                            details
                        </p>
                    </div>

                    {/* ── Map container ── */}
                    <div
                        className="h-[80vh] bg-slate-200/50 dark:bg-gray-800/50 relative overflow-hidden transition-colors duration-300"
                        ref={mapRef}
                    >
                        <TransformWrapper
                            minScale={0.5}
                            maxScale={3.5}
                            initialScale={1}
                            wheel={{ step: 0.12 }}
                            doubleClick={{ disabled: true }}
                            panning={{ velocityDisabled: true }}
                            onTransformed={(_ref, state) =>
                                setCurrentScale(state.scale)
                            }
                        >
                            <>
                                <ZoomControls scale={currentScale} />

                                {/* Legend */}
                                <div className="absolute top-16 left-4 z-30 bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-md border border-slate-200/50 dark:border-gray-700/50 p-2.5 flex flex-col gap-2 min-w-[120px] backdrop-blur-sm transition-colors duration-300">
                                    {LEGEND.map(({ color, border, label }) => (
                                        <div
                                            key={label}
                                            className="flex items-center gap-2"
                                        >
                                            <div
                                                className="w-3 h-3 rounded"
                                                style={{
                                                    background: color,
                                                    border: `2px solid ${border}`,
                                                }}
                                            />
                                            <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                                                {label}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* ── SVG + Marker overlay (both inside TransformComponent so marker zooms/pans with map) ── */}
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
                                    {/* Floor plan */}
                                    <object
                                        data="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                                        type="image/svg+xml"
                                        className="w-full h-full object-contain select-none"
                                        onLoad={handleSvgLoad}
                                        style={{ pointerEvents: 'all' }}
                                    />

                                    {/* Map marker — renders on top of the SVG, moves with it automatically */}
                                    {markerPos && selectedStall && (
                                        <div
                                            style={{
                                                position: 'absolute',
                                                left: markerPos.x,
                                                top: markerPos.y,
                                                // Pin tip points to stall top-center
                                                transform:
                                                    'translate(-50%, -100%)',
                                                pointerEvents: 'none',
                                                zIndex: 10,
                                                filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.35))',
                                                // Smooth entrance animation
                                                animation:
                                                    'markerPop 0.2s cubic-bezier(0.34,1.56,0.64,1)',
                                            }}
                                        >
                                            <MapMarker />
                                        </div>
                                    )}
                                </TransformComponent>
                            </>
                        </TransformWrapper>

                        {/* Backdrop — closes modal & clears marker */}
                        {selectedStall && (
                            <div
                                className="absolute inset-0 z-40"
                                onClick={clearSelection}
                            />
                        )}

                        {/* ── Stall detail modal ── */}
                        {stall && (
                            <div
                                className={`
                                    absolute z-50
                                    bg-gray-50/95 dark:bg-gray-800/95 backdrop-blur-sm
                                    rounded-xl shadow-2xl border-2 border-blue-400/50
                                    flex flex-col
                                    transform transition-all duration-200 ease-out
                                    ${
                                        selectedStall
                                            ? 'scale-100 opacity-100 pointer-events-auto'
                                            : 'scale-95 opacity-0 pointer-events-none'
                                    }
                                `}
                                style={{
                                    left: computedModalStyle.left,
                                    top: computedModalStyle.top,
                                    width: 280,
                                    maxHeight: 260,
                                    overflow: 'hidden',
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex flex-col h-full">
                                    <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-2 h-2 rounded-full"
                                                style={{
                                                    background: getStallColors(
                                                        stall.status,
                                                        occupiedStalls.includes(
                                                            stall.id.toString(),
                                                        ),
                                                    ).fill,
                                                    border: `2px solid ${
                                                        getStallColors(
                                                            stall.status,
                                                            occupiedStalls.includes(
                                                                stall.id.toString(),
                                                            ),
                                                        ).stroke
                                                    }`,
                                                }}
                                            />
                                            <div>
                                                <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                                                    Stall {stall.stall_number}
                                                </h3>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                    {stall.establishment.replace(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={clearSelection}
                                            className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            <svg
                                                className="w-3 h-3 text-gray-500"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M6 18L18 6M6 6l12 12"
                                                />
                                            </svg>
                                        </button>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-3 space-y-3">
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="bg-slate-50/80 dark:bg-gray-800/50 p-2 rounded border border-slate-200/50 dark:border-gray-700/50">
                                                <p className="text-[9px] text-gray-500 font-bold uppercase">
                                                    Status
                                                </p>
                                                <span
                                                    className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                                        stall.status ===
                                                        'available'
                                                            ? 'bg-green-100 text-green-700'
                                                            : stall.status ===
                                                                'occupied'
                                                              ? 'bg-red-100 text-red-700'
                                                              : stall.status ===
                                                                  'reserved'
                                                                ? 'bg-amber-100 text-amber-700'
                                                                : 'bg-gray-200 text-gray-700'
                                                    }`}
                                                >
                                                    {stall.status}
                                                </span>
                                            </div>

                                            <div className="bg-slate-50/80 dark:bg-gray-800/50 p-2 rounded border border-slate-200/50 dark:border-gray-700/50">
                                                <p className="text-[9px] text-gray-500 font-bold uppercase">
                                                    Rate
                                                </p>
                                                <p className="text-sm font-bold text-gray-900">
                                                    ₱
                                                    {Number(
                                                        stall.rental_rate,
                                                    ).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>

                                        {stall.vendor && (
                                            <div className="bg-white p-2 rounded border border-gray-200">
                                                <p className="text-[9px] text-gray-500 font-bold uppercase">
                                                    Vendor
                                                </p>
                                                <p className="text-sm font-semibold text-gray-900">
                                                    {stall.vendor}
                                                </p>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-2 gap-1.5">
                                            {stall.vendor &&
                                                stall.vendor_user_id && (
                                                    <button
                                                        onClick={() =>
                                                            router.visit(
                                                                route(
                                                                    'market-supervisor.manage-vendors.index',
                                                                ),
                                                                {
                                                                    data: {
                                                                        viewVendorId:
                                                                            stall.vendor_user_id,
                                                                    },
                                                                },
                                                            )
                                                        }
                                                        className="w-full px-2 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-xs font-semibold"
                                                    >
                                                        View Vendor
                                                    </button>
                                                )}
                                            {stall.status === 'occupied' &&
                                                stall.vendor_user_id && (
                                                    <button
                                                        onClick={() =>
                                                            router.visit(
                                                                route(
                                                                    'market-supervisor.payment.index',
                                                                ),
                                                                {
                                                                    data: {
                                                                        viewVendorId:
                                                                            stall.vendor_user_id,
                                                                    },
                                                                },
                                                            )
                                                        }
                                                        className="w-full px-2 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition text-xs font-semibold"
                                                    >
                                                        Payment History
                                                    </button>
                                                )}
                                        </div>
                                    </div>

                                    <div className="px-3 py-2 bg-slate-200/50 dark:bg-gray-800/50 border-t border-slate-200/50 dark:border-gray-700/50 text-[9px] text-gray-500 flex justify-between">
                                        <span>ID: {stall.id}</span>
                                        <span className="bg-slate-300/50 dark:bg-gray-700/50 px-1 py-0.5 rounded">
                                            {stall.gym_id}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Marker pop animation */}
            <style>{`
                @keyframes markerPop {
                    0%   { transform: translate(-50%, -80%) scale(0.5); opacity: 0; }
                    100% { transform: translate(-50%, -100%) scale(1);  opacity: 1; }
                }
            `}</style>
        </AppSidebarLayout>
    );
}
