import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import type { Stall } from './types';

interface VendorData {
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
    vendorData?: VendorData;
    stalls?: Stall[];
    buttonText?: string;
    variant?:
        | 'default'
        | 'destructive'
        | 'outline'
        | 'secondary'
        | 'ghost'
        | 'link';
    className?: string;
}

export default function RentalApplicationButton({
    buttonText = 'Apply for Stall Rental',
    variant = 'default',
    className = 'w-full',
}: RentalApplicationButtonProps) {
    return (
        <Link href="/vendor/rental-application">
            <Button variant={variant} className={className}>
                {buttonText}
            </Button>
        </Link>
    );
}
