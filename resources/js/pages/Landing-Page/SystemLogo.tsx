export default function SystemLogo() {
    return (
        <div className="flex flex-col items-center justify-center leading-tight">
            {/* Top Row: MEED + Logo */}
            <div className="flex items-center mb-2">
                <span className="text-2xl font-bold text-blue-600 tracking-wide">
                    MEED
                </span>
                <img
                    src="/Images/MEEDOLogo.png"
                    alt="MEED Logo"
                    className="h-8 w-8 object-contain"
                />
            </div>

            {/* Subtitle - Removed whitespace-nowrap and added text-center */}
            <span className="text-[10px] text-gray-500 text-center max-w-[300px] text-nowrap">
                Municipal Economic Enterprise Development Office
            </span>
        </div>
    );
}
