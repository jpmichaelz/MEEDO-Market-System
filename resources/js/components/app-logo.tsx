import SystemLogo from '@/pages/Landing-Page/SystemLogo';

export default function AppLogo() {
    return (
        <div className="flex flex-col items-start w-full space-y-1">
            <div className="flex items-start justify-start">
                <SystemLogo />
            </div>

            <span className="hidden text-xs font-semibold text-gray-700 text-left md:block">
                Municipal Economic Enterprise Development Office
            </span>
            <span className="text-xs font-semibold text-gray-700 text-left md:hidden">
                MEEDO
            </span>
        </div>
    );
}
