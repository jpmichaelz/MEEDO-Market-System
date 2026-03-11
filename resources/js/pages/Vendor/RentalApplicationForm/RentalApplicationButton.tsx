import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import RentalApplicationModal from './RentalApplicationModal';

interface Stall {
    id: string;
    name: string;
    status: 'available' | 'occupied';
}

interface RentalApplicationData {
    name: string;
    address: string;
    birthdate: string;
    sex: string;
    residence: string;
    civilStatus: string;
    occupation: string;
    annualGrossIncome: string;
    contact: string;
    selectedStall: string;
}

interface RentalApplicationButtonProps {
    vendorData?: RentalApplicationData;
    stalls: Stall[];
    buttonText?: string;
    variant?:
        | 'default'
        | 'outline'
        | 'secondary'
        | 'ghost'
        | 'link'
        | 'destructive';
    size?: 'default' | 'sm' | 'lg' | 'icon';
    className?: string;
}

export default function RentalApplicationButton({
    vendorData,
    stalls,
    buttonText = 'New Rental Application',
    variant = 'default',
    size = 'default',
    className = '',
}: RentalApplicationButtonProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <Button
                variant={variant}
                size={size}
                onClick={() => setIsModalOpen(true)}
                className={className}
            >
                <Plus className="w-4 h-4 mr-2" />
                {buttonText}
            </Button>

            <RentalApplicationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                vendorData={vendorData}
                stalls={stalls}
            />
        </>
    );
}
