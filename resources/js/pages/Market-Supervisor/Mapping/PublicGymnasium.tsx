import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import Drawer from './components/Drawer';
import DrawerForm from './components/DrawerForm';
import MapLegend from './components/MapLegend';
import MapMarker from './components/MapMarker';
import StallDrawer from './components/StallDrawer';
import ZoomControls from './components/ZoomControls';
import { useStallMapping } from './hooks/useStallMapping';
import type { Stall } from './types';
import { ESTABLISHMENT_MAPS } from './types';

interface PublicGymnasiumProps {
    stalls: Stall[];
}

export default function PublicGymnasium({
    stalls: initialStalls,
}: PublicGymnasiumProps) {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('public_gymnasium');

    // Extract unique establishments from stalls
    const establishments = useMemo(() => {
        const uniqueEstablishments = new Set<string>();
        initialStalls.forEach((stall) => {
            uniqueEstablishments.add(stall.establishment);
        });
        return Array.from(uniqueEstablishments).sort();
    }, [initialStalls]);

    // Filter stalls based on selected establishment
    const filteredStalls = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return initialStalls;
        }
        return initialStalls.filter(
            (stall) => stall.establishment === selectedEstablishment,
        );
    }, [initialStalls, selectedEstablishment]);

    // Get current map based on selected establishment
    const currentMap = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return ESTABLISHMENT_MAPS.public_gymnasium; // Default to public gymnasium
        }
        return (
            ESTABLISHMENT_MAPS[
                selectedEstablishment as keyof typeof ESTABLISHMENT_MAPS
            ] || ESTABLISHMENT_MAPS.public_gymnasium
        );
    }, [selectedEstablishment]);

    const {
        selectedStall,
        occupiedStalls,
        markerPos,
        currentScale,
        isLoading,
        error,
        isDrawerOpen,
        isEditMode,
        isFetchingStall,
        isSubmitting,
        submitError,
        submitSuccess,
        selectedStallData: stall,
        formData,
        mapRef,
        setCurrentScale,
        clearSelection,
        handleSvgLoad,
        handleFormChange,
        handleFormSubmit,
        setIsEditMode,
    } = useStallMapping({
        initialStalls: filteredStalls,
        currentEstablishment: selectedEstablishment,
    });

    return (
        <AppSidebarLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Market Supervisor', href: '/market-supervisor' },
                { title: 'Public Gymnasium Floor Plan', href: '#' },
            ]}
        >
            <Head title="Public Gymnasium Floor Plan" />

            <div className="p-3 md:p-4 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 overflow-hidden backdrop-blur-sm transition-colors duration-300">
                    <div className="p-2 border-b border-blue-200/50 dark:border-blue-500/20 transition-colors duration-300">
                        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Public Gymnasium Floor Plan
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Interactive stall mapping view with dynamic
                            establishment switching
                        </p>
                    </div>
                    <div className="p-3 border-b border-blue-200/50 dark:border-blue-500/20 transition-colors duration-300">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <svg
                                    className="w-4 h-4 text-gray-500 dark:text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                                    />
                                </svg>
                                <label
                                    htmlFor="establishment-filter"
                                    className="text-sm font-medium text-gray-700 dark:text-gray-300"
                                >
                                    Filter by Establishment:
                                </label>
                            </div>
                            <select
                                id="establishment-filter"
                                value={selectedEstablishment}
                                onChange={(e) =>
                                    setSelectedEstablishment(e.target.value)
                                }
                                className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 cursor-pointer hover:border-gray-400 dark:hover:border-gray-500"
                            >
                                <option value="all">All Establishments</option>
                                {establishments.map((establishment) => (
                                    <option
                                        key={establishment}
                                        value={establishment}
                                    >
                                        {establishment
                                            .replace('_', ' ')
                                            .replace(/\b\w/g, (l) =>
                                                l.toUpperCase(),
                                            )}
                                    </option>
                                ))}
                            </select>
                            {selectedEstablishment !== 'all' && (
                                <button
                                    onClick={() =>
                                        setSelectedEstablishment('all')
                                    }
                                    className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200 flex items-center gap-1"
                                >
                                    <svg
                                        className="w-3 h-3"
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
                                    Clear
                                </button>
                            )}
                        </div>
                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            Showing {filteredStalls.length} of{' '}
                            {initialStalls.length} stalls
                            {selectedEstablishment !== 'all' && (
                                <span className="ml-1">
                                    in{' '}
                                    <span className="font-medium text-gray-700 dark:text-gray-300">
                                        {selectedEstablishment
                                            .replace('_', ' ')
                                            .replace(/\b\w/g, (l) =>
                                                l.toUpperCase(),
                                            )}
                                    </span>
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Map Container */}
                    <div
                        className="h-[70vh] bg-slate-200/50 dark:bg-gray-800/50 relative overflow-hidden transition-colors duration-300"
                        ref={mapRef}
                    >
                        {currentMap ? (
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
                                    <MapLegend />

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
                                            data={currentMap}
                                            type="image/svg+xml"
                                            className="w-full h-full object-contain select-none"
                                            onLoad={handleSvgLoad}
                                            style={{ pointerEvents: 'all' }}
                                        />

                                        {/* Map marker */}
                                        <MapMarker
                                            position={markerPos || undefined}
                                            isVisible={!!selectedStall}
                                        />
                                    </TransformComponent>
                                </>
                            </TransformWrapper>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <div className="text-center">
                                    <svg
                                        className="w-16 h-16 mx-auto text-gray-400 mb-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                                        />
                                    </svg>
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                        No Map Available
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {selectedEstablishment === 'all'
                                            ? 'Select an establishment to view its floor plan'
                                            : `No map available for ${selectedEstablishment.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Stall Drawer */}
                        <Drawer isOpen={isDrawerOpen} onClose={clearSelection}>
                            {stall && !isEditMode ? (
                                /* View Mode - Show Stall Drawer */
                                <StallDrawer
                                    stall={stall}
                                    isFetchingStall={isFetchingStall}
                                    onEditStall={() => setIsEditMode(true)}
                                    onClose={clearSelection}
                                />
                            ) : (
                                /* Edit/Create Mode - Show Stall Form */
                                <DrawerForm
                                    stall={stall}
                                    formData={formData}
                                    isFetchingStall={isFetchingStall}
                                    isSubmitting={isSubmitting}
                                    submitError={submitError}
                                    submitSuccess={submitSuccess}
                                    occupiedStalls={occupiedStalls}
                                    availableEstablishments={establishments}
                                    currentEstablishment={selectedEstablishment}
                                    sections={[]}
                                    onClose={() => {
                                        clearSelection();
                                        setIsEditMode(false);
                                    }}
                                    onFormChange={handleFormChange}
                                    onSubmit={handleFormSubmit}
                                />
                            )}
                        </Drawer>
                    </div>
                </div>
            </div>

            {/* Loading and error states */}
            {isLoading && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-gray-900/80">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Loading stall data...
                        </p>
                    </div>
                </div>
            )}

            {error && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-gray-900/80">
                    <div className="text-center">
                        <div className="text-red-600 mb-2">
                            <svg
                                className="w-8 h-8 mx-auto"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {error}
                        </p>
                    </div>
                </div>
            )}

            {/* Animations */}
            <style>{`
                @keyframes markerPop {
                    0%   { transform: translate(-50%, -80%) scale(0.5); opacity: 0; }
                    100% { transform: translate(-50%, -100%) scale(1);  opacity: 1; }
                }
                @keyframes fadeIn {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideIn {
                    0% { opacity: 0; transform: translateX(20px); }
                    100% { opacity: 1; transform: translateX(0); }
                }
                @keyframes fadeInDown {
                    0% { opacity: 0; transform: translateY(-10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
                .animate-slideIn {
                    animation: slideIn 0.4s ease-out;
                }
                .animate-fadeInDown {
                    animation: fadeInDown 0.3s ease-out;
                }
            `}</style>
        </AppSidebarLayout>
    );
}
