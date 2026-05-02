import React from 'react';
import type { SelectedStallDisplayProps } from './types';

const SelectedStallDisplay: React.FC<SelectedStallDisplayProps> = ({
    selectedStall,
}) => {
    if (!selectedStall) {
        return (
            <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2">
                <span className="text-xs font-bold text-emerald-900">
                    No stall selected
                </span>
            </div>
        );
    }

    return (
        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2 flex items-center justify-between">
            <div className="flex flex-col leading-tight">
                <span className="text-xs font-bold text-emerald-900">
                    Gym Stall {selectedStall}
                </span>
                <span className="text-[10px] text-emerald-600 font-mono">
                    STALL NO: GYM-{selectedStall}
                </span>
            </div>
            <div className="px-1.5 py-0.5 bg-emerald-600 text-white rounded text-[10px] font-bold">
                gym_{selectedStall}
            </div>
        </div>
    );
};

export default SelectedStallDisplay;
