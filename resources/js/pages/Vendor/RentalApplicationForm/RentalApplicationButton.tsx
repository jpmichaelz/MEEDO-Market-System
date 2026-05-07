import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

export default function RentalApplicationButton() {
    return (
        <Link href="/vendor/rental-application">
            <Button className="w-full">Apply for Stall Rental</Button>
        </Link>
    );
}
