import type { Stall } from '../types';

interface StallSelectionState {
    isThisStallSelected: boolean;
    showAsSelected: boolean;
}

export function isStallSelected(
    stall: Stall,
    selectedStallNumber?: string // Direct reference to form's selected stall
): StallSelectionState {
    // Check if this stall is currently selected by comparing stall numbers
    const isThisStallSelected = selectedStallNumber === stall.stall_number;

    // Show as selected if this stall is actually selected via button click
    const showAsSelected = isThisStallSelected;

    return {
        isThisStallSelected,
        showAsSelected,
    };
}

export function getStallSelectionButtonProps(
    stall: Stall,
    selectedStallNumber?: string, // Direct reference to form's selected stall
    onStallSelect?: (stallNumber: string) => void,
    onUpdateStallVisuals?: (svgCellId: string | null) => void,
    onClose?: () => void
) {
    const { showAsSelected } = isStallSelected(stall, selectedStallNumber);

    const handleClick = () => {
        // If this stall is already confirmed selected, unselect it
        if (showAsSelected) {
            onUpdateStallVisuals?.(null);
            if (onStallSelect) {
                onStallSelect(''); // Empty string to indicate no selection
            }
        } else {
            // Handle stall selection
            if (onStallSelect) {
                console.log('Selecting stall:', stall.stall_number);
                onStallSelect(stall.stall_number);
            }
            // Update SVG visual to show selected stall
            if (onUpdateStallVisuals && stall.svg_cell_id) {
                onUpdateStallVisuals(stall.svg_cell_id);
            }

            // Close drawer after successful selection
            if (onClose) {
                onClose();
            }
        }
    };

    const buttonClassName = `flex-1 px-4 h-12 rounded-lg transition-all duration-200 font-semibold shadow-sm hover:shadow-md transform hover:scale-[1.02] flex items-center justify-center ${showAsSelected
            ? 'bg-blue-600 hover:bg-blue-700 text-white ring-2 ring-blue-300 ring-offset-2'
            : 'bg-green-600 hover:bg-green-700 text-white'
        }`;

    return {
        handleClick,
        buttonClassName,
        showAsSelected,
    };
}