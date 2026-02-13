import SystemLogo from '@/pages/Landing-Page/SystemLogo';

export default function AppLogo() {
    return (
        <div className="flex flex-1 flex-col items-start">
            <div className="flex w-full items-center justify-start">
                <div className="max-w-[250px] flex-shrink-0 md:max-w-[300px]">
                    <SystemLogo />
                </div>
            </div>

            <span className="mt-1 hidden text-xs font-semibold text-gray-700 md:block">
                Municipal Economic Enterprise Development Office
            </span>
            <span className="text-xs font-semibold text-gray-700 md:hidden">
                MEEDO
            </span>
        </div>
    );
}
