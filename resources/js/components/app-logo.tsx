import SystemLogoWhite from '@/pages/Landing-Page/SystemLogoWhite';

export default function AppLogo() {
    return (
        <div className="flex flex-col items-start w-full space-y-1">
            <div className="flex items-start justify-start">
                <SystemLogoWhite />
            </div>

            <span className="hidden text-xs font-semibold text-white text-left md:block">
                Municipal Economic Enterprise Development Office
            </span>
            <span className="text-xs font-semibold text-white text-left md:hidden">
                MEEDO
            </span>
        </div>
    );
}
