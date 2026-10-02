import { AnimatePresence, motion } from 'framer-motion';
import type { RentalApplicationData, Section, Stall } from '../types';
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
                className="w-full"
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
                    />
                )}

                {/* Step 2: 1-Screen Confirmation & Submission with prefilled vendor details */}
                {currentStep === 2 && (
                    <ReviewStep
                        vendorData={vendorData}
                        stalls={stalls}
                    />
                )}
            </motion.div>
        </AnimatePresence>
    );
}
