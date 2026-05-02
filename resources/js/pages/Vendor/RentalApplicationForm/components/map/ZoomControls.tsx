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
            <div className="absolute top-4 right-4 z-30 flex flex-col bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-md border border-slate-200/50 dark:border-gray-700/50 overflow-hidden backdrop-blur-sm transition-colors duration-300">
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        zoomIn();
                    }}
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
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        zoomOut();
                    }}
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
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        resetTransform();
                    }}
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

            {scale && (
                <div className="absolute top-4 left-4 z-30 bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-md border border-slate-200/50 dark:border-gray-700/50 px-3 py-2 text-xs font-medium text-gray-700 backdrop-blur-sm transition-colors duration-300">
                    Zoom: {Math.round(scale * 100)}%
                </div>
            )}
        </>
    );
}
