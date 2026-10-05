interface ZoomControlsProps {
    scale?: number;
    zoomIn: () => void;
    zoomOut: () => void;
    resetTransform: () => void;
}

export default function ZoomControls({
    scale,
    zoomIn,
    zoomOut,
    resetTransform,
}: ZoomControlsProps) {
    return (
        <>
            <div className="absolute bottom-20 right-2 sm:bottom-20 sm:right-4 z-30 flex flex-col bg-white/95 dark:bg-[#111622]/95 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden backdrop-blur-2xl transition-all duration-300 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        zoomIn();
                    }}
                    className="p-2 sm:p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 border-b border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    title="Zoom in"
                    aria-label="Zoom in"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                    </svg>
                </button>
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        zoomOut();
                    }}
                    className="p-2 sm:p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 border-b border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    title="Zoom out"
                    aria-label="Zoom out"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M20 12H4"
                        />
                    </svg>
                </button>
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        resetTransform();
                    }}
                    className="p-2 sm:p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    title="Reset view"
                    aria-label="Reset view"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                    </svg>
                </button>
            </div>

            {scale && (
                <div className="hidden sm:block absolute bottom-4 left-24 z-30 bg-white/95 dark:bg-[#111622]/95 rounded-xl border border-slate-200/80 dark:border-slate-800 px-3 py-1 text-xs font-bold text-slate-700 dark:text-slate-300 backdrop-blur-2xl shadow-xs">
                    Zoom: {Math.round(scale * 100)}%
                </div>
            )}
        </>
    );
}
