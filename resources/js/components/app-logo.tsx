import SystemLogo from '@/pages/Landing-Page/SystemLogo';
import { Link } from '@inertiajs/react';

export default function AppLogo() {
    return (
        <Link href="/" className="flex flex-1 flex-col items-start">
            <div className="flex w-full items-center justify-start">
                <div className="max-w-[250px] flex-shrink-0 md:max-w-[300px]">
                    <SystemLogo />
                </div>
            </div>

            <span className="mt-1 hidden text-xs font-medium text-gray-600 md:block">
                Municipal Economic Enterprise Development Office
            </span>
            <span className="text-xs font-medium text-gray-600 md:hidden">
                MEEDO
            </span>
        </Link>
    );
}
