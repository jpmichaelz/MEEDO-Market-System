import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';

export default function RentalApplicationButton() {
    return (
        <Link href="/vendor/rental-application">
            <Button className="w-full">Apply for Stall Rental</Button>
        </Link>
    );
}
