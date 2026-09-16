export default function FeatureStall() {
    const sections = [
        {
            type: 'Meat Section',
            badge: 'Sanitation Verified',
            description:
                'Fresh cuts handled daily with strict health and sanitation compliance tracking.',
            image: '/Images/FeaturedStallsImg/meatStall.jpg',
        },
        {
            type: 'Vegetable Section',
            badge: 'Farm Fresh',
            description:
                'Locally harvested produce stalls monitored with daily spot checks.',
            image: '/Images/FeaturedStallsImg/vegetableStall.jpg',
        },
        {
            type: 'Fish Section',
            badge: 'Daily Catch',
            description:
                'Fresh seafood stalls managed with automated lease renewal records.',
            image: '/Images/FeaturedStallsImg/fishStall.jpg',
        },
        {
            type: 'Grocery Section',
            badge: 'Essentials',
            description:
                'Dry and packaged goods tracked under unified digital inventory systems.',
            image: '/Images/FeaturedStallsImg/driedFishStall.jpg',
        },
        {
            type: 'Dry Goods Section',
            badge: 'Retail & Apparel',
            description:
                'Clothing, textiles, and household essentials under digital documentation.',
            image: '/Images/FeaturedStallsImg/fruitStall.jpg',
        },
        {
            type: 'Eatery Section',
            badge: 'Hot Meals',
            description:
                'Cooked meal food stalls monitored for food safety and health compliance.',
            image: '/Images/FeaturedStallsImg/eateryStall.jpg',
        },
        {
            type: 'Tobacco Section',
            badge: 'Licensed',
            description:
                'Regulated tobacco vendors monitored with official compliance verification.',
            image: '/Images/FeaturedStallsImg/tobaccoStall.jpg',
        },
        {
            type: 'Grinding Section',
            badge: 'Milling Services',
            description:
                'Grain and spice milling services tracked for operational safety.',
            image: '/Images/FeaturedStallsImg/fruitStall.jpg',
        },
        {
            type: 'Dried Fish Section',
            badge: 'Local Specialty',
            description:
                'Traditional dried seafood stalls managed under strict hygiene guidelines.',
            image: '/Images/FeaturedStallsImg/driedFishStall.jpg',
        },
        {
            type: 'Salted Fish Section',
            badge: 'Preserved Goods',
            description:
                'Salt-preserved produce vendors tracked with digital permit verification.',
            image: '/Images/FeaturedStallsImg/fishStall.jpg',
        },
        {
            type: 'Fancy Section',
            badge: 'Novelties',
            description:
                'Accessories, gifts, and souvenir stalls with streamlined lease management.',
            image: '/Images/FeaturedStallsImg/fruitStall.jpg',
        },
        {
            type: 'Fruit Section',
            badge: 'Seasonal Harvest',
            description:
                'Farm-fresh seasonal fruit stalls supported by real-time location mapping.',
            image: '/Images/FeaturedStallsImg/fruitStall.jpg',
        },
        {
            type: 'Cafeteria Section',
            badge: 'Dining & Drinks',
            description:
                'Beverage and dining spaces managed for high foot-traffic market zones.',
            image: '/Images/FeaturedStallsImg/cafeteriaStall.jpg',
        },
    ];
    // Duplicate sections to ensure seamless infinite looping without gaps
    const marqueeSections = [...sections, ...sections];

    return (
        <section className="relative border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/50 py-12 sm:py-16 lg:py-24 backdrop-blur-sm overflow-hidden">
            {/* Background Pattern */}
            <div
                className="absolute inset-0 z-0 opacity-30 pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='1' fill='%2394a3b8'/%3E%3C/svg%3E")`,
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 mb-8 sm:mb-12 text-center">
                <span className="inline-block px-3.5 py-1 mb-3 text-xs font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase bg-blue-50 dark:bg-blue-950/60 border border-blue-200/50 dark:border-blue-800/50 rounded-full shadow-2xs">
                    Market Directory
                </span>
                <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Featured{' '}
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        Market Sections
                    </span>
                </h2>
                <div className="mt-3 mx-auto w-16 sm:w-24 h-1 sm:h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full mb-4 sm:mb-6 shadow-2xs" />
                <p className="max-w-2xl mx-auto text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 px-2">
                    Explore a diverse range of market sectors managed with{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                        precision and efficiency
                    </span>{' '}
                    through the MEEDO digital ecosystem.
                </p>
            </div>

            {/* Infinite Marquee Track with gradient fade edges */}
            <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
                <div className="flex w-max gap-4 sm:gap-6 py-2 sm:py-4 animate-marquee hover:[animation-play-state:paused]">
                    {marqueeSections.map((section, idx) => (
                        <div
                            key={`${section.type}-${idx}`}
                            className="group relative w-[260px] sm:w-[320px] md:w-[340px] flex-shrink-0 flex flex-col rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-2xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-blue-500/40 overflow-hidden select-none cursor-pointer"
                        >
                            <div className="relative h-44 sm:h-60 overflow-hidden">
                                <img
                                    src={section.image}
                                    alt={section.type}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />

                                <div className="absolute top-3 sm:top-4 left-3 sm:left-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-blue-600/90 text-white backdrop-blur-md shadow-sm">
                                        {section.badge}
                                    </span>
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-5">
                                    <h3 className="text-base sm:text-xl font-bold text-white tracking-tight">
                                        {section.type}
                                    </h3>
                                </div>
                            </div>
                            <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between">
                                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2 sm:line-clamp-3">
                                    {section.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}