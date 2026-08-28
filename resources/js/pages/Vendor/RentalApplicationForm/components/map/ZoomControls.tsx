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
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex flex-col bg-white/90 dark:bg-gray-800/90 rounded-xl shadow-md border border-slate-200/80 dark:border-gray-700/80 overflow-hidden backdrop-blur-md transition-all duration-300">
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        zoomIn();
                    }}
                    className="p-2 sm:p-2 hover:bg-slate-100 dark:hover:bg-gray-700/60 active:bg-slate-200 dark:active:bg-gray-700 border-b border-slate-200/80 dark:border-gray-700/80 text-gray-700 dark:text-gray-300 transition-colors cursor-pointer"
                    title="Zoom in"
                    aria-label="Zoom in"
                >
                    <svg
                        className="w-4 h-4 sm:w-4 sm:h-4"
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
                    className="p-2 sm:p-2 hover:bg-slate-100 dark:hover:bg-gray-700/60 active:bg-slate-200 dark:active:bg-gray-700 border-b border-slate-200/80 dark:border-gray-700/80 text-gray-700 dark:text-gray-300 transition-colors cursor-pointer"
                    title="Zoom out"
                    aria-label="Zoom out"
                >
                    <svg
                        className="w-4 h-4 sm:w-4 sm:h-4"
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
                    className="p-2 sm:p-2 hover:bg-slate-100 dark:hover:bg-gray-700/60 active:bg-slate-200 dark:active:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors cursor-pointer"
                    title="Reset view"
                    aria-label="Reset view"
                >
                    <svg
                        className="w-4 h-4 sm:w-4 sm:h-4"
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

            {scale && (
                <div className="hidden sm:block absolute bottom-3 left-3 z-30 bg-white/90 dark:bg-gray-800/90 rounded-lg shadow-sm border border-slate-200/80 dark:border-gray-700/80 px-2.5 py-1 text-[11px] font-medium text-gray-700 dark:text-gray-300 backdrop-blur-md transition-colors duration-300">
                    Zoom: {Math.round(scale * 100)}%
                </div>
            )}
        </>
    );
}
