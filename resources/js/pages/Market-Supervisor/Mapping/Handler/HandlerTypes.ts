import React from 'react';
import type { BulkEditFormData, Stall } from '../types';

/** Shared SVG element refs */
export interface SvgElementRefs {
    svgElements: React.RefObject<Map<string, Element>>;
}

/** Stall visual styling actions */
export interface StallStylingActions {
    applyStallStyling: (
        rect: SVGRectElement,
        statusPath: string,
        stallNumber: string,
        title?: string | null,
    ) => void;
    getStallStatusPath: (status: string, isOccupied: boolean) => string;
}

/** Update Stall Handler config */
export interface UpdateStallConfig {
    data: {
        stallMap: Map<string, Stall>;
    };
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
    refs: SvgElementRefs;
    styling: StallStylingActions;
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
        setFormData: (data: any) => void;
    };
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
        setIsAssignStallsModalOpen?: (open: boolean) => void;
        setIsBulkEditMode: (mode: boolean) => void;
        setBulkFormData: (
            data:
                | BulkEditFormData
                | ((prev: BulkEditFormData) => BulkEditFormData),
        ) => void;
        setIsBulkSubmitting: (submitting: boolean) => void;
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
    refs: SvgElementRefs;
    styling: StallStylingActions;
}

/** SVG Interaction Handler config */
export interface SvgInteractionConfig {
    refs: {
        map: React.RefObject<HTMLDivElement | null>;
        svgElements: React.RefObject<Map<string, Element>>;
        stallMap: React.RefObject<Map<string, Stall>>;
        occupiedSet: React.RefObject<Set<string>>;
        isBulkEditMode: React.RefObject<boolean>;
        isDrawerOpen?: React.RefObject<boolean>;
        transformRef?: React.RefObject<any>;
    };
    data: {
        currentEstablishment: string;
    };
    actions: {
        clearSelection: () => void;
        toggleStallSelection: (svgCellId: string) => void;
        setMarkerPos: (pos: any) => void;
        setSelectedStall: (stall: string | null) => void;
        setIsDrawerOpen: (open: boolean) => void;
        setSelectedStallData: (stall: Stall | null) => void;
        setFormData: (data: any) => void;
        setIsEditMode: (mode: boolean) => void;
        getAutoSectionId: (establishment: string) => number | null;
        setHoveredCellId: (id: string | null) => void;
        setHoverPosition: (pos: any) => void;
    };
    styling: StallStylingActions;
}
