interface SystemLogoProps {
    scrolled?: boolean;
}

export default function SystemLogo({ scrolled = false }: SystemLogoProps) {
    const sizeClasses = scrolled
        ? 'w-auto max-w-[105px] max-h-[40px] sm:max-w-[120px] sm:max-h-[42px] md:max-w-[130px] md:max-h-[44px]'
        : 'w-auto max-w-[115px] max-h-[44px] sm:max-w-[135px] sm:max-h-[48px] md:max-w-[150px] md:max-h-[50px] lg:max-w-[160px] lg:max-h-[52px]';

    return (
        <>
            <img
                src="/icons/MeedoLogoWithName2.png"
                alt="MEEDO Logo"
                className={`transition-all duration-300 object-contain dark:hidden ${sizeClasses}`}
            />
            <img
                src="/icons/MeedoLogoWithNameWhite.png"
                alt="MEEDO Logo"
                className={`transition-all duration-300 object-contain hidden dark:block ${sizeClasses}`}
            />
        </>
    );
}
