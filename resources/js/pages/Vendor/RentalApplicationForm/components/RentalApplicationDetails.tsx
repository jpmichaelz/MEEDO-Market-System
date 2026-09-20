import { AnimatePresence, motion } from 'framer-motion';
import type { RentalApplicationData, Section, Stall } from '../types';
import PersonalInfoStep from './Steps/PersonalInfoStep';
import ProcessingStep from './Steps/ProcessingStep';
import ReviewStep from './Steps/ReviewStep';
import StallSelectionStep from './Steps/StallSelectionStep';

// Types
interface RentalApplicationDetailsProps {
    currentStep: number;
    vendorData?: RentalApplicationData;
    onInputChange?: (field: keyof RentalApplicationData, value: string) => void;
    stalls: Stall[];
    sections?: Section[];
    onMapInteraction?: () => void;
}

// Main Component
export default function RentalApplicationDetails({
    currentStep,
    vendorData,
    onInputChange,
    stalls,
    sections = [],
    onMapInteraction,
}: RentalApplicationDetailsProps) {
    const handleChange = (
        field: keyof RentalApplicationData,
        value: string,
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
                {currentStep === 1 && (
                    <PersonalInfoStep
                        vendorData={vendorData}
                        onChange={handleChange}
                    />
                )}
                {currentStep === 2 && (
                    <StallSelectionStep
                        stalls={stalls}
                        sections={sections}
                        selectedStall={vendorData?.selectedStall}
                        onStallSelect={(stallId) =>
                            handleChange('selectedStall', stallId)
                        }
                        onMapInteraction={onMapInteraction}
                    />
                )}
                {currentStep === 3 && (
                    <ReviewStep
                        vendorData={vendorData}
                        stalls={stalls}
                    />
                )}
                {currentStep === 4 && <ProcessingStep />}
            </motion.div>
        </AnimatePresence>
    );
}
