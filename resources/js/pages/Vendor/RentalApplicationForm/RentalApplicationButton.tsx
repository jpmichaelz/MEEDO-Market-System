import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import RentalApplicationModal from './RentalApplicationModal';
import type { RentalApplicationData, Stall } from './types';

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
