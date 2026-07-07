interface SystemLogoProps {
    scrolled?: boolean;
}

export default function SystemLogoWhite({ scrolled = false }: SystemLogoProps) {
    return (
        <>
            <img
                src="/icons/MeedoLogoWithNameWhite.png"
                alt="MEEDO Logo"
                fetchPriority="high"
                loading="eager"
                className={`object-contain ${
                    scrolled
                        ? 'w-auto h-auto max-w-25 max-h-25 sm:max-w-30 sm:max-h-30 md:max-w-32 md:max-h-32 lg:max-w-35 lg:max-h-35'
                        : 'w-auto h-auto max-w-25 max-h-25 sm:max-w-30 sm:max-h-30 md:max-w-37.5 md:max-h-37.5 lg:max-w-43 lg:max-h-42.5'
                }`}
            />
        </>
    );
}
