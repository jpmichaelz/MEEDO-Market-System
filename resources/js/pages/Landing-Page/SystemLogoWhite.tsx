interface SystemLogoProps {
    scrolled?: boolean;
}

export default function SystemLogoWhite({ scrolled = false }: SystemLogoProps) {
    return (
        <>
            <img
                src="/icons/MeedoLogoWithNameWhite.png"
                alt="MEEDO Logo"
                className={`transition-all duration-300 object-contain ${
                    scrolled
                        ? 'w-auto h-auto max-w-[100px] max-h-[100px] sm:max-w-[120px] sm:max-h-[120px] md:max-w-[128px] md:max-h-[128px] lg:max-w-[140px] lg:max-h-[140px]'
                        : 'w-auto h-auto max-w-[100px] max-h-[100px] sm:max-w-[120px] sm:max-h-[120px] md:max-w-[150px] md:max-h-[150px] lg:max-w-[172px] lg:max-h-[170px]'
                }`}
            />
        </>
    );
}
