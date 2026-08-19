import type { ReactZoomPanPinchContentRef } from 'react-zoom-pan-pinch';
import type { BulkEditFormData, Stall } from '../types';
import type { StallFormData } from './StallActionsHandler';

/** Shared styling actions used by multiple handlers */
export interface StallStylingActions {
    applyStallStyling: (
        el: Element,
        svgPath: string,
        stallNumber?: string,
    ) => void;
    getStallStatusPath: (status: string, isOccupied: boolean) => string;
}

/** SVG Interaction Handler config */
export interface SvgInteractionConfig {
    refs: {
        map: React.RefObject<HTMLDivElement | null>;
        svgElements: React.RefObject<Map<string, Element> | null>;
        stallMap: React.RefObject<Map<string, Stall>>;
        occupiedSet: React.RefObject<Set<string>>;
        isBulkEditMode: React.RefObject<boolean>;
        transformRef?: React.RefObject<ReactZoomPanPinchContentRef | null>;
    };
    data: {
        currentEstablishment: string;
        minScale?: number;
        maxScale?: number;
    };
    actions: {
        clearSelection: () => void;
        toggleStallSelection: (svgCellId: string) => void;
        setMarkerPos: (pos: { x: number; y: number } | null) => void;
        setSelectedStall: (stall: string | null) => void;
        setIsDrawerOpen: (open: boolean) => void;
        setSelectedStallData: (data: Stall | null) => void;
        setFormData: (
            data: StallFormData | ((prev: StallFormData) => StallFormData),
        ) => void;
        setIsEditMode: (edit: boolean) => void;
        getAutoSectionId: (establishment: string) => number | null;
        setHoveredCellId?: (id: string | null) => void;
        setHoverPosition?: (pos: { x: number; y: number } | null) => void;
    };
    styling: StallStylingActions;
}

/** Bulk Actions Handler config */
export interface BulkActionsConfig {
    actions: {
        clearSelection: () => void;
        setSelectedStalls: (
            stalls: Set<string> | ((prev: Set<string>) => Set<string>),
        ) => void;
        setBulkSubmitError: (error: string | null) => void;
        setBulkSubmitSuccess: (success: boolean) => void;
        setIsBulkEditModalOpen: (open: boolean) => void;
        setIsBulkEditMode: (mode: boolean) => void;
        setBulkFormData: (
            data:
                | BulkEditFormData
                | ((prev: BulkEditFormData) => BulkEditFormData),
        ) => void;
        setIsBulkSubmitting: (submitting: boolean) => void;
    };
    refs: {
        svgElements: React.RefObject<Map<string, Element>>;
    };
    styling: StallStylingActions;
}

/** Create Stall Handler config */
export interface CreateStallConfig {
    actions: {
        setIsSubmitting: (submitting: boolean) => void;
        setSubmitError: (error: string | null) => void;
        setSubmitSuccess: (success: boolean) => void;
        setDynamicStallMap: (
            map:
                | Map<string, Stall>
                | ((prev: Map<string, Stall>) => Map<string, Stall>),
        ) => void;
        setOccupiedStalls: (
            stalls: string[] | ((prev: string[]) => string[]),
        ) => void;
    };
    refs: {
        svgElements: React.MutableRefObject<Map<string, Element>>;
    };
    styling: StallStylingActions;
}

/** Update Stall Handler config */
export interface UpdateStallConfig extends CreateStallConfig {
    data: {
        stallMap: Map<string, Stall>;
    };
}

/** Stall Actions Handler config */
export interface StallActionsConfig {
    data: {
        stallMap: Map<string, Stall>;
        currentEstablishment: string;
        selectedStallData: Stall | null;
    };
    actions: {
        setIsFetchingStall: (fetching: boolean) => void;
        setSubmitError: (error: string | null) => void;
        setIsSubmitting: (submitting: boolean) => void;
        setSubmitSuccess: (success: boolean) => void;
        setFormData: (
            data: StallFormData | ((prev: StallFormData) => StallFormData),
        ) => void;
    };
}
