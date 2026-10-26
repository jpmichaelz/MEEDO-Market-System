import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
    getAutoSectionId,
    getNextStallNumber,
    getStallNumberPrefix,
} from '@/consts/establishments';
import type { BulkAssignStallsFormData, Section, Stall } from '../types';

const RATE_PRESETS = [600, 800, 1200, 1500, 1800, 2000, 2500, 3000];

const STANDARD_SECTION_RATES: Record<string, number> = {
    eatery: 2500,
    meat: 2500,
    cafeteria: 2000,
    fish: 2000,
    'salted fish': 1800,
    tobacco: 1800,
    'dry goods': 1800,
    grocery: 2200,
    'general merchandise': 2200,
    fruit: 1600,
    vegetable: 1500,
    fancy: 1500,
    grinding: 1500,
    'food court': 3000,
};

const ESTABLISHMENT_DEFAULT_RATES: Record<string, number> = {
    public_gymnasium: 1200,
    bus_terminal: 800,
    lambago_cafe_barangay_6: 600,
    lambago_cafe_barangay_3: 600,
    public_market: 1800,
};

interface AssignStallsModalProps {
    isOpen: boolean;
    selectedStalls: Set<string>;
    stallMap: Map<string, Stall>;
    currentEstablishment: string;
    sections: Section[];
    isSubmitting: boolean;
    submitError: string | null;
    submitSuccess: boolean;
    onClose: () => void;
    onSubmit: (formData: BulkAssignStallsFormData) => void;
}

export default function AssignStallsModal({
    isOpen,
    selectedStalls,
    stallMap,
    currentEstablishment,
    sections,
    isSubmitting,
    submitError,
    submitSuccess,
    onClose,
    onSubmit,
}: AssignStallsModalProps) {
    const openerRef = React.useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (isOpen) {
            openerRef.current = (document.activeElement as HTMLElement) || null;
        } else if (openerRef.current) {
            openerRef.current.focus?.();
            openerRef.current = null;
        }
    }, [isOpen]);

    const effectiveEstablishment = useMemo(() => {
        return currentEstablishment === 'all'
            ? 'public_gymnasium'
            : currentEstablishment;
    }, [currentEstablishment]);

    const isPublicMarket = effectiveEstablishment === 'public_market';

    const defaultSectionId = useMemo(() => {
        if (!isPublicMarket) return null;
        return sections.length > 0
            ? sections[0].section_id
            : getAutoSectionId('public_market');
    }, [isPublicMarket, sections]);

    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(
        defaultSectionId,
    );
    const [customPrefix, setCustomPrefix] = useState(() =>
        getStallNumberPrefix(effectiveEstablishment),
    );
    const [startNumber, setStartNumber] = useState<number>(1);
    const [rentalRate, setRentalRate] = useState<number>(0);
    const [status, setStatus] = useState<'available' | 'maintenance'>(
        'available',
    );

    // Compute suggested rate based on section and establishment
    const suggestedRate = useMemo(() => {
        if (isPublicMarket && selectedSectionId) {
            const sec = sections.find(
                (s) => s.section_id === selectedSectionId,
            );
            const secName = sec?.section_name?.toLowerCase() || '';
            const matchedKey = Object.keys(STANDARD_SECTION_RATES).find((k) =>
                secName.includes(k),
            );
            if (matchedKey) return STANDARD_SECTION_RATES[matchedKey];
        }
        return ESTABLISHMENT_DEFAULT_RATES[effectiveEstablishment] || 1500;
    }, [isPublicMarket, selectedSectionId, sections, effectiveEstablishment]);

    // Initialize section selection and rate when modal opens
    useEffect(() => {
        if (!isOpen) return;
        const validSection =
            isPublicMarket && sections.length > 0
                ? sections[0].section_id
                : null;
        setSelectedSectionId(validSection);

        let initialRate =
            ESTABLISHMENT_DEFAULT_RATES[effectiveEstablishment] || 1500;
        if (isPublicMarket && validSection) {
            const sec = sections.find((s) => s.section_id === validSection);
            const secName = sec?.section_name?.toLowerCase() || '';
            const matchedKey = Object.keys(STANDARD_SECTION_RATES).find((k) =>
                secName.includes(k),
            );
            if (matchedKey) initialRate = STANDARD_SECTION_RATES[matchedKey];
        }
        setRentalRate(initialRate);
    }, [isOpen]);

    // Recalculate prefix and next starting number when modal opens or establishment/section changes
    useEffect(() => {
        if (!isOpen) return;

        const prefix = getStallNumberPrefix(effectiveEstablishment);
        setCustomPrefix(prefix);

        const activeSection = isPublicMarket ? selectedSectionId : null;
        const nextSuggested = getNextStallNumber(
            effectiveEstablishment,
            stallMap,
            activeSection,
            prefix,
        );

        // Extract starting number from the suggested string
        const match = nextSuggested.match(/(\d+)$/);
        const nextNum = match ? parseInt(match[1], 10) : 1;
        setStartNumber(nextNum);
    }, [
        isOpen,
        effectiveEstablishment,
        selectedSectionId,
        isPublicMarket,
        stallMap,
    ]);

    const handleSectionChange = (sectionId: number | null) => {
        setSelectedSectionId(sectionId);
        const nextSuggested = getNextStallNumber(
            effectiveEstablishment,
            stallMap,
            sectionId,
            customPrefix,
        );
        const match = nextSuggested.match(/(\d+)$/);
        const nextNum = match ? parseInt(match[1], 10) : 1;
        setStartNumber(nextNum);

        // Auto-update rate to section suggestion if unchanged or default
        if (sectionId) {
            const sec = sections.find((s) => s.section_id === sectionId);
            const secName = sec?.section_name?.toLowerCase() || '';
            const matchedKey = Object.keys(STANDARD_SECTION_RATES).find((k) =>
                secName.includes(k),
            );
            if (matchedKey) {
                setRentalRate(STANDARD_SECTION_RATES[matchedKey]);
            }
        }
    };

    const handlePrefixChange = (newPrefix: string) => {
        setCustomPrefix(newPrefix);
        const activeSection = isPublicMarket ? selectedSectionId : null;
        const nextSuggested = getNextStallNumber(
            effectiveEstablishment,

            stallMap,
            activeSection,
            newPrefix,
        );
        const match = nextSuggested.match(/(\d+)$/);
        const nextNum = match ? parseInt(match[1], 10) : 1;
        setStartNumber(nextNum);
    };

    // Format selected cells in order and generate their stall numbers
    const previewCells = useMemo(() => {
        const cellArray = Array.from(selectedStalls);
        return cellArray.map((cellId, index) => {
            const currentNum = Number(startNumber || 1) + index;
            const stallNum = `${customPrefix}${currentNum}`;
            return {
                svg_cell_id: cellId,
                stall_number: stallNum,
            };
        });
    }, [selectedStalls, customPrefix, startNumber]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedStalls.size === 0) return;

        const rateNum = Number(rentalRate) || 0;
        if (rateNum < 0.01) {
            toast.error('Invalid Rental Rate', {
                description: 'Monthly rental rate must be at least ₱0.01.',
            });
            return;
        }

        onSubmit({
            establishment: effectiveEstablishment,
            section_id: isPublicMarket ? selectedSectionId : null,
            rental_rate: rateNum,
            status,
            cells: previewCells,
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity duration-300"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Modal Dialog */}
            <div className="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col max-h-[90vh] z-10 animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shrink-0">
                            <svg
                                className="w-5 h-5 text-white"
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
                        </div>
                        <div>
                            <h3 className="text-lg font-bold">
                                Assign Stalls to Floor Plan
                            </h3>
                            <p className="text-xs text-blue-100">
                                Registering{' '}
                                <span className="font-bold underline">
                                    {selectedStalls.size} cell
                                    {selectedStalls.size !== 1 ? 's' : ''}
                                </span>{' '}
                                as new stalls in{' '}
                                <span className="font-semibold capitalize">
                                    {effectiveEstablishment.replace(/_/g, ' ')}
                                </span>
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white p-2 rounded-lg bg-white/10 hover:bg-white/20 transition cursor-pointer"
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </div>

                {/* Body Form */}
                <form
                    onSubmit={handleSubmit}
                    className="p-6 space-y-4 overflow-y-auto flex-1"
                >
                    {/* Error & Success Banners */}
                    {submitError && (
                        <div className="p-3.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                            <span className="font-bold">Error:</span>
                            <span>{submitError}</span>
                        </div>
                    )}

                    {submitSuccess && (
                        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                            ✓ Stalls assigned successfully!
                        </div>
                    )}

                    {/* Section Selector (Public Market Only) */}
                    {isPublicMarket && (
                        <div className="p-3.5 bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl">
                            <label
                                htmlFor="assign_section_id"
                                className="block text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-200 mb-1.5"
                            >
                                Market Section{' '}
                                <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="assign_section_id"
                                value={selectedSectionId ?? ''}
                                onChange={(e) =>
                                    handleSectionChange(
                                        e.target.value
                                            ? Number(e.target.value)
                                            : null,
                                    )
                                }
                                className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-blue-300 dark:border-blue-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white cursor-pointer"
                                required
                            >
                                <option value="" disabled>
                                    -- Select Market Section --
                                </option>
                                {sections.map((sec) => (
                                    <option
                                        key={sec.section_id}
                                        value={sec.section_id}
                                    >
                                        {sec.section_name}
                                    </option>
                                ))}
                            </select>
                            <p className="text-[11px] text-blue-700 dark:text-blue-300 mt-1">
                                Note: In Public Market, stall numbers (e.g.
                                MARKET-1) are scoped by section.
                            </p>
                        </div>
                    )}

                    {/* Naming Configuration */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label
                                htmlFor="assign_custom_prefix"
                                className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"
                            >
                                Stall Prefix
                            </label>
                            <input
                                id="assign_custom_prefix"
                                type="text"
                                value={customPrefix}
                                onChange={(e) =>
                                    handlePrefixChange(e.target.value)
                                }
                                placeholder="e.g. GYM-, MARKET-, TERMINAL-"
                                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-500 dark:border-gray-400 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white font-mono"
                                required
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="assign_start_number"
                                className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"
                            >
                                Starting Number
                            </label>
                            <input
                                id="assign_start_number"
                                type="number"
                                min={1}
                                value={startNumber}
                                onChange={(e) =>
                                    setStartNumber(
                                        Math.max(
                                            1,
                                            parseInt(e.target.value, 10) || 1,
                                        ),
                                    )
                                }
                                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-500 dark:border-gray-400 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white font-mono"
                                required
                            />
                        </div>
                    </div>

                    {/* Rate & Status */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label
                                    htmlFor="assign_rental_rate"
                                    className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300"
                                >
                                    Monthly Rental Rate (₱)
                                </label>
                                {suggestedRate > 0 &&
                                    rentalRate !== suggestedRate && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setRentalRate(suggestedRate)
                                            }
                                            className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                        >
                                            Use suggested (₱
                                            {suggestedRate.toLocaleString()})
                                        </button>
                                    )}
                            </div>
                            <div className="relative">
                                <span className="absolute left-3 top-2 text-sm text-gray-500 font-bold">
                                    ₱
                                </span>
                                <input
                                    id="assign_rental_rate"
                                    type="number"
                                    min={0.01}
                                    step="0.01"
                                    value={rentalRate}
                                    onChange={(e) =>
                                        setRentalRate(
                                            Math.max(
                                                0,
                                                parseFloat(e.target.value) || 0,
                                            ),
                                        )
                                    }
                                    className="w-full pl-7 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-500 dark:border-gray-400 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white font-mono"
                                    required
                                />
                            </div>

                            {/* Rate Preset Chips */}
                            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mr-0.5">
                                    Presets:
                                </span>
                                {RATE_PRESETS.map((preset) => {
                                    const isActive = rentalRate === preset;
                                    return (
                                        <button
                                            key={preset}
                                            type="button"
                                            onClick={() =>
                                                setRentalRate(preset)
                                            }
                                            className={`px-2 py-0.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                                                isActive
                                                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs scale-102'
                                                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-300 hover:text-blue-600'
                                            }`}
                                        >
                                            ₱{preset.toLocaleString()}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="assign_status"
                                className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"
                            >
                                Initial Status
                            </label>
                            <select
                                id="assign_status"
                                value={status}
                                onChange={(e) =>
                                    setStatus(
                                        e.target.value as
                                            | 'available'
                                            | 'maintenance',
                                    )
                                }
                                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-500 dark:border-gray-400 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white cursor-pointer"
                            >
                                <option value="available">
                                    Available (Ready to Rent)
                                </option>
                                <option value="maintenance">
                                    Under Maintenance
                                </option>
                            </select>
                        </div>
                    </div>

                    {/* Live Assignment Preview */}
                    <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-3.5 bg-gray-50/50 dark:bg-gray-800/30">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase text-gray-600 dark:text-gray-400">
                                Live Assignment Preview ({previewCells.length})
                            </span>
                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                ₱{rentalRate.toLocaleString()} / mo each
                            </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                            {previewCells.map((item, idx) => (
                                <div
                                    key={item.svg_cell_id}
                                    className="flex items-center justify-between bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-lg text-xs"
                                >
                                    <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                        <span className="w-4 text-[10px] font-mono text-gray-400">
                                            #{idx + 1}
                                        </span>
                                        <span className="font-mono text-[11px] truncate max-w-[90px]">
                                            {item.svg_cell_id}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <span className="text-gray-400 font-bold">
                                            ➔
                                        </span>
                                        <span className="font-bold text-blue-600 dark:text-blue-400 font-mono">
                                            {item.stall_number}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-800">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={
                                isSubmitting ||
                                selectedStalls.size === 0 ||
                                (isPublicMarket && !selectedSectionId)
                            }
                            className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Assigning Stalls...
                                </>
                            ) : (
                                `Confirm Assign (${selectedStalls.size} Stall${selectedStalls.size !== 1 ? 's' : ''})`
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
