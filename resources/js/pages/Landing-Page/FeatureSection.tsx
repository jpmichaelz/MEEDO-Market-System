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
        <section className="relative border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-[#0E131F] py-10 sm:py-14 lg:py-16 backdrop-blur-sm overflow-hidden transition-colors duration-300">
            {/* Background Pattern */}
            <div
                className="absolute inset-0 z-0 opacity-25 dark:opacity-10 pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='1' fill='%2394a3b8'/%3E%3C/svg%3E")`,
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 mb-5 sm:mb-8 text-center">
                <span className="inline-block px-3 py-0.5 mb-2 text-xs font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase bg-blue-50 dark:bg-blue-950/60 border border-blue-200/50 dark:border-blue-900/40 rounded-full shadow-2xs">
                    Market Directory
                </span>
                <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                    Featured{' '}
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                        Market Sections
                    </span>
                </h2>
                <div className="mt-2 mx-auto w-12 sm:w-16 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500 rounded-full mb-3 sm:mb-4 shadow-2xs" />
                <p className="max-w-2xl mx-auto text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 px-2">
                    Explore a diverse range of market sectors managed with{' '}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                        precision and efficiency
                    </span>{' '}
                    through the MEEDO digital ecosystem.
                </p>
            </div>

            {/* Infinite Marquee Track with gradient fade edges */}
            <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
                <div className="flex w-max gap-3.5 sm:gap-5 py-2 animate-marquee hover:[animation-play-state:paused]">
                    {marqueeSections.map((section, idx) => (
                        <div
                            key={`${section.type}-${idx}`}
                            className="group relative w-[230px] sm:w-[270px] md:w-[290px] flex-shrink-0 flex flex-col rounded-xl sm:rounded-2xl bg-white/95 dark:bg-[#111622] backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-blue-500/40 overflow-hidden select-none cursor-pointer"
                        >
                            <div className="relative h-36 sm:h-44 overflow-hidden">
                                <img
                                    src={section.image}
                                    alt={section.type}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />

                                <div className="absolute top-2.5 sm:top-3 left-2.5 sm:left-3">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold bg-blue-600/90 text-white backdrop-blur-md shadow-xs">
                                        {section.badge}
                                    </span>
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                                    <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                                        {section.type}
                                    </h3>
                                </div>
                            </div>
                            <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between">
                                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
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