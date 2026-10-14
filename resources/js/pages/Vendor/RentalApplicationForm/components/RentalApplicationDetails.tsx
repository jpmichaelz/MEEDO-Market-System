import { AnimatePresence, motion } from 'framer-motion';
import type { RentalApplicationData, Section, Stall } from '../types';
import PersonalInfoStep from './Steps/PersonalInfoStep';
import ReviewStep from './Steps/ReviewStep';
import StallSelectionStep from './Steps/StallSelectionStep';

// Types
interface RentalApplicationDetailsProps {
    currentStep: number;
    vendorData?: RentalApplicationData;
    onInputChange?: (
        field: keyof RentalApplicationData,
        value: string | string[],
    ) => void;
    stalls: Stall[];
    sections?: Section[];
    onMapInteraction?: () => void;
    errors?: Record<string, string>;
    onBackToList?: () => void;
    selectedStallLabel?: string;
    hasSelectedStall?: boolean;
}

// Main Component
export default function RentalApplicationDetails({
    currentStep,
    vendorData,
    onInputChange,
    stalls,
    sections = [],
    onMapInteraction,
    errors = {},
    onBackToList,
    selectedStallLabel,
    hasSelectedStall,
}: RentalApplicationDetailsProps) {
    const handleChange = (
        field: keyof RentalApplicationData,
        value: string | string[],
    ) => {
        onInputChange?.(field, value);
    };

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 15, scale: 0.99 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -15, scale: 0.99 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="w-full flex-1 flex flex-col min-h-0 h-full"
            >
                {/* Step 1: Interactive Market Map Stall Selection */}
                {currentStep === 1 && (
                    <StallSelectionStep
                        stalls={stalls}
                        sections={sections}
                        selectedStall={vendorData?.selectedStall}
                        selectedStalls={
                            vendorData?.selectedStalls ||
                            (vendorData?.selectedStall
                                ? [vendorData.selectedStall]
                                : [])
                        }
                        onStallSelect={(stallId) =>
                            handleChange('selectedStall', stallId)
                        }
                        onStallsChange={(stallIds) => {
                            handleChange('selectedStalls', stallIds);
                            handleChange('selectedStall', stallIds[0] || '');
                        }}
                        onMapInteraction={onMapInteraction}
                        validationError={errors?.selectedStall}
                        onBackToList={onBackToList}
                        currentStep={currentStep}
                        selectedStallLabel={selectedStallLabel}
                        hasSelectedStall={hasSelectedStall}
                    />
                )}

                {/* Step 2: Editable application details */}
                {currentStep === 2 && (
                    <PersonalInfoStep
                        vendorData={vendorData}
                        onChange={handleChange}
                        errors={errors}
                    />
                )}

                {/* Step 3: Review & Submission */}
                {currentStep === 3 && (
                    <ReviewStep
                        vendorData={vendorData}
                        stalls={stalls}
                    />
                )}
            </motion.div>
        </AnimatePresence>
    );
}
