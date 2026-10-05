import { toast } from 'sonner';
import type { Stall } from '../types';

interface StallSelectionState {
    isThisStallSelected: boolean;
    showAsSelected: boolean;
}

export function isStallSelected(
    stall: Stall,
    selectedStallNumber?: string,
    selectedStalls?: string[],
): StallSelectionState {
    const isThisStallSelected = Boolean(
        (selectedStallNumber &&
            (selectedStallNumber === stall.stall_number ||
                selectedStallNumber === stall.svg_cell_id ||
                selectedStallNumber === stall.id.toString() ||
                selectedStallNumber === `GYM-${stall.stall_number}` ||
                `GYM-${selectedStallNumber}` === stall.stall_number)) ||
            (selectedStalls &&
                selectedStalls.some(
                    (id) =>
                        id === stall.stall_number ||
                        id === stall.svg_cell_id ||
                        id === stall.id.toString() ||
                        id === `GYM-${stall.stall_number}` ||
                        `GYM-${id}` === stall.stall_number,
                )),
    );

    return {
        isThisStallSelected,
        showAsSelected: isThisStallSelected,
    };
}

export function getStallSelectionButtonProps(
    stall: Stall,
    selectedStallNumber?: string,
    selectedStalls?: string[],
    onStallSelect?: (stallNumber: string) => void,
    onStallsChange?: (stallIds: string[]) => void,
    onUpdateStallVisuals?: (target: string | string[] | null) => void,
    onClose?: () => void,
    isMultiSelectMode: boolean = false,
) {
    const { showAsSelected } = isStallSelected(
        stall,
        selectedStallNumber,
        selectedStalls,
    );

    const handleClick = () => {
        const identifier =
            stall.stall_number || stall.svg_cell_id || stall.id.toString();
        const currentList =
            selectedStalls && selectedStalls.length > 0
                ? [...selectedStalls]
                : selectedStallNumber
                  ? [selectedStallNumber]
                  : [];

        if (showAsSelected) {
            // Deselect
            const updated = isMultiSelectMode
                ? currentList.filter(
                      (id) =>
                          id !== identifier &&
                          id !== stall.stall_number &&
                          id !== stall.svg_cell_id &&
                          id !== stall.id.toString() &&
                          id !== `GYM-${stall.stall_number}`,
                  )
                : [];
            onStallsChange?.(updated);
            onStallSelect?.(updated[0] || '');
            onUpdateStallVisuals?.(updated);
            toast.info(`Stall ${stall.stall_number} removed from selection`, {
                duration: 2500,
            });
        } else {
            if (!isMultiSelectMode) {
                // Strict single select: replace all with this single stall
                const updated = [identifier];
                onStallsChange?.(updated);
                onStallSelect?.(identifier);
                onUpdateStallVisuals?.(updated);
                toast.success(`Stall ${stall.stall_number} selected`, {
                    duration: 2500,
                });
                if (onClose) {
                    onClose();
                }
                return;
            }

            if (currentList.length >= 3) {
                toast.warning('Maximum Limit Reached', {
                    description:
                        'You can select up to 3 stalls per application.',
                    duration: 4000,
                });
                return;
            }
            const updated = [...currentList, identifier];
            onStallsChange?.(updated);
            onStallSelect?.(updated[0] || identifier);
            onUpdateStallVisuals?.(updated);
            toast.success(
                `Stall ${stall.stall_number} selected (${updated.length}/3)`,
                { duration: 2500 },
            );
            if (onClose) {
                onClose();
            }
        }
    };

    const buttonClassName = `flex-1 px-4 h-11 sm:h-12 rounded-xl transition-all duration-200 font-bold shadow-md hover:shadow-lg active:scale-[0.98] flex items-center justify-center cursor-pointer text-xs sm:text-sm ${
        showAsSelected
            ? 'bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white shadow-rose-500/25'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/25'
    }`;

    return {
        handleClick,
        buttonClassName,
        showAsSelected,
    };
}