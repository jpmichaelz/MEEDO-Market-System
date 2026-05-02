import type { RentalApplicationData, Stall } from '../types';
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
    onMapInteraction?: () => void;
}

// Main Component
export default function RentalApplicationDetails({
    currentStep,
    vendorData,
    onInputChange,
    stalls,
    onMapInteraction,
}: RentalApplicationDetailsProps) {
    const handleChange = (
        field: keyof RentalApplicationData,
        value: string,
    ) => {
        onInputChange?.(field, value);
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return (
                    <PersonalInfoStep
                        vendorData={vendorData}
                        onChange={handleChange}
                    />
                );
            case 2:
                return (
                    <StallSelectionStep
                        stalls={stalls}
                        selectedStall={vendorData?.selectedStall}
                        onStallSelect={(stallId) =>
                            handleChange('selectedStall', stallId)
                        }
                        onMapInteraction={onMapInteraction}
                    />
                );
            case 3:
                return <ReviewStep vendorData={vendorData} />;
            case 4:
                return <ProcessingStep />;
            default:
                return null;
        }
    };

    return <>{renderStep()}</>;
}
