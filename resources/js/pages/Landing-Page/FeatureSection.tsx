import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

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
    return (
        <>
            <style>{`
                .swiper-pagination {
                    bottom: -50px !important;
                    top: auto !important;
                    left: 50% !important;
                    transform: translateX(-50%) !important;
                }
                .swiper-pagination-bullet {
                    background: #cbd5e1 !important;
                    opacity: 1 !important;
                    width: 8px !important;
                    height: 8px !important;
                    margin: 0 4px !important;
                    transition: all 0.3s ease !important;
                }
                .swiper-pagination-bullet-active {
                    background: #2563eb !important;
                    width: 28px !important;
                    border-radius: 6px !important;
                }
            `}</style>
            <section className="relative border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/50 py-16 lg:py-20 backdrop-blur-sm">
                <div
                    className="absolute inset-0 z-0 opacity-30"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='1' fill='%2394a3b8'/%3E%3C/svg%3E")`,
                    }}
                />
                <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
                    <div className="mb-16 text-center">
                        <span className="inline-block px-4 py-1.5 mb-4 text-xs font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase bg-blue-50 dark:bg-blue-950/60 border border-blue-200/50 dark:border-blue-800/50 rounded-full shadow-sm">
                            Market Directory
                        </span>
                        <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                            Featured{' '}
                            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Market Sections
                            </span>
                        </h2>
                        <div className="mt-4 mx-auto w-24 h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full mb-6 shadow-sm" />
                        <p className="max-w-2xl mx-auto text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                            Explore a diverse range of market sectors managed
                            with
                            <span className="font-semibold text-slate-900 dark:text-white">
                                {' '}
                                precision and efficiency{' '}
                            </span>
                            through the MEEDO digital ecosystem.
                        </p>
                    </div>

                    <div className="relative pb-16">
                        <Swiper
                            modules={[Navigation, Pagination, Autoplay]}
                            spaceBetween={30}
                            navigation={{
                                prevEl: '.swiper-button-prev-custom',
                                nextEl: '.swiper-button-next-custom',
                            }}
                            slidesPerView={3}
                            pagination={{
                                clickable: true,
                                type: 'bullets',
                            }}
                            autoplay={{
                                delay: 3500,
                                disableOnInteraction: false,
                            }}
                            breakpoints={{
                                0: { slidesPerView: 1 },
                                640: { slidesPerView: 2 },
                                1024: { slidesPerView: 3 },
                            }}
                            className="w-full"
                        >
                            {sections.map((section, i) => (
                                <SwiperSlide key={i}>
                                    <div className="group mx-1 flex h-full flex-col rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:border-blue-500/40 overflow-hidden">
                                        <div className="relative h-64 overflow-hidden">
                                            <img
                                                src={section.image}
                                                alt={section.type}
                                                loading="lazy"
                                                decoding="async"
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
                                            
                                            <div className="absolute top-4 left-4">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-600/90 text-white backdrop-blur-md shadow-md">
                                                    {section.badge}
                                                </span>
                                            </div>

                                            <div className="absolute bottom-0 left-0 right-0 p-5">
                                                <h3 className="text-xl font-bold text-white tracking-tight">
                                                    {section.type}
                                                </h3>
                                            </div>
                                        </div>
                                        <div className="p-5 flex-1 flex flex-col justify-between">
                                            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                                {section.description}
                                            </p>
                                        </div>
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>

                        {/* Custom Navigation Arrows */}
                        <button className="swiper-button-prev-custom absolute top-1/2 left-2 z-10 -translate-y-1/2 rounded-full bg-white p-3 shadow-lg transition-all hover:scale-110 hover:bg-slate-100 md:-translate-x-12">
                            <svg
                                className="h-6 w-6 text-slate-700"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 19l-7-7 7-7"
                                />
                            </svg>
                        </button>
                        <button className="swiper-button-next-custom absolute top-1/2 right-2 z-10 -translate-y-1/2 rounded-full bg-white p-3 shadow-lg transition-all hover:scale-110 hover:bg-slate-100 md:translate-x-12">
                            <svg
                                className="h-6 w-6 text-slate-700"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5l7 7-7 7"
                                />
                            </svg>
                        </button>
                    </div>
                </div>
            </section>
        </>
    );
}
