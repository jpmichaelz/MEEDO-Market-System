import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import BulkEditDrawer from './components/BulkEditDrawer';
import Drawer from './components/Drawer';
import DrawerForm from './components/DrawerForm';
import MapLegend from './components/MapLegend';
import MapMarker from './components/MapMarker';
import StallDrawer from './components/StallDrawer';
import ZoomControls from './components/ZoomControls';
import { useStallMapping } from './hooks/useStallMapping';
import type { Stall } from './types';
import { ESTABLISHMENT_MAPS } from './types';

interface StallMapsProps {
    stalls: Stall[];
    establishments: string[];
}

export default function StallMap({
    stalls: initialStalls,
    establishments: availableEstablishments,
}: StallMapsProps) {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');

    // Filter stalls by selected establishment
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
        isBulkEditMode,
        selectedStalls,
        isBulkEditModalOpen,
        bulkFormData,
        isBulkSubmitting,
        bulkSubmitError,
        bulkSubmitSuccess,
        mapRef,
        setCurrentScale,
        clearSelection,
        handleSvgLoad,
        handleFormChange,
        handleFormSubmit,
        setIsEditMode,
        toggleBulkEditMode,
        clearBulkSelection,
        handleBulkFormChange,
        handleBulkFormSubmit,
        setIsBulkEditModalOpen,
    } = useStallMapping({
        initialStalls: filteredStalls,
        currentEstablishment: selectedEstablishment,
    });

    return (
        <AppSidebarLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Market Supervisor', href: '/market-supervisor' },
                { title: 'Stall Mapping', href: '#' },
            ]}
        >
            <Head title="Stall Mapping" />

            <div className="p-4 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300">
                    {/* Header Section */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Stall Mapping
                                </h1>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    Filter by establishment to view specific
                                    floor plans
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                {/* Bulk Edit Controls */}
                                <div className="flex items-center gap-2">
                                    {isBulkEditMode && (
                                        <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg border border-blue-200 dark:border-blue-800 transition-all duration-200">
                                            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                                {selectedStalls.size} selected
                                            </span>
                                            <button
                                                onClick={clearBulkSelection}
                                                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 transition-colors duration-150"
                                            >
                                                Clear
                                            </button>
                                        </div>
                                    )}
                                    <button
                                        onClick={toggleBulkEditMode}
                                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 transform hover:scale-105 ${
                                            isBulkEditMode
                                                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600'
                                        }`}
                                    >
                                        {isBulkEditMode ? (
                                            <span className="flex items-center gap-2">
                                                <svg
                                                    className="w-4 h-4"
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
                                                Exit Bulk Edit
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-2">
                                                <svg
                                                    className="w-4 h-4"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                    />
                                                </svg>
                                                Bulk Edit Stalls
                                            </span>
                                        )}
                                    </button>
                                    {isBulkEditMode &&
                                        selectedStalls.size > 0 && (
                                            <button
                                                onClick={() =>
                                                    setIsBulkEditModalOpen(true)
                                                }
                                                className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-all duration-200 transform hover:scale-105 shadow-sm flex items-center gap-2"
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
                                                        strokeWidth={2}
                                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                    />
                                                </svg>
                                                Edit Selected (
                                                {selectedStalls.size})
                                            </button>
                                        )}
                                </div>

                                {/* Establishment Filter */}
                                <div className="flex items-center gap-2">
                                    <label
                                        htmlFor="establishment-filter"
                                        className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap"
                                    >
                                        Establishment:
                                    </label>
                                    <select
                                        id="establishment-filter"
                                        value={selectedEstablishment}
                                        onChange={(e) =>
                                            setSelectedEstablishment(
                                                e.target.value,
                                            )
                                        }
                                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-blue-400 dark:focus:border-blue-400 transition-all duration-200"
                                    >
                                        <option value="all">
                                            All Establishments
                                        </option>
                                        {availableEstablishments.map(
                                            (establishment: string) => (
                                                <option
                                                    key={establishment}
                                                    value={establishment}
                                                >
                                                    {establishment
                                                        .replace(/_/g, ' ')
                                                        .replace(
                                                            /\b\w/g,
                                                            (l: string) =>
                                                                l.toUpperCase(),
                                                        )}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Map container */}
                    <div
                        className="h-[75vh] lg:h-[80vh] bg-gray-100 dark:bg-gray-900 relative overflow-hidden transition-colors duration-300 flex"
                        ref={mapRef}
                    >
                        {/* Legend Sidebar */}
                        <div className="w-56 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 p-4 overflow-y-auto">
                            <MapLegend />
                        </div>

                        {/* Map Area */}
                        <div className="flex-1 relative">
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
                        </div>
                    </div>
                </div>
            </div>

            {/* Loading and error states */}
            {isLoading && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm">
                    <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                        <div className="animate-spin rounded-full h-10 w-10 border-3 border-blue-600 border-t-transparent mx-auto mb-3"></div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                            Loading stall data...
                        </p>
                    </div>
                </div>
            )}

            {error && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm">
                    <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-sm mx-4">
                        <div className="text-red-600 mb-3">
                            <svg
                                className="w-10 h-10 mx-auto"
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
                        <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                            {error}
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
                        availableEstablishments={availableEstablishments}
                        currentEstablishment={selectedEstablishment}
                        onClose={() => {
                            clearSelection();
                            setIsEditMode(false);
                        }}
                        onFormChange={handleFormChange}
                        onSubmit={handleFormSubmit}
                    />
                )}
            </Drawer>

            {/* Bulk Edit Modal */}
            <BulkEditDrawer
                isOpen={isBulkEditModalOpen}
                selectedCount={selectedStalls.size}
                formData={bulkFormData}
                isSubmitting={isBulkSubmitting}
                submitError={bulkSubmitError}
                submitSuccess={bulkSubmitSuccess}
                establishments={availableEstablishments}
                onClose={() => setIsBulkEditModalOpen(false)}
                onFormChange={handleBulkFormChange}
                onSubmit={handleBulkFormSubmit}
            />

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
