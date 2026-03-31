import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

export default function FeatureStall() {
    const sections = [
        {
            type: 'Meat Section',
            description:
                'Fresh cuts handled daily with proper sanitation tracking.',
            image: '/Images/FeaturedStallsImg/meatStall.jpg',
        },
        {
            type: 'Vegetable Section',
            description:
                'Locally sourced produce with digital stall monitoring.',
            image: '/Images/FeaturedStallsImg/vegetableStall.jpg',
        },
        {
            type: 'Fish Section',
            description:
                'Seafood stalls managed with compliance and renewal records.',
            image: '/Images/FeaturedStallsImg/fishStall.jpg',
        },
        {
            type: 'Grocery Section',
            description:
                'Dry and packaged goods tracked under one digital system.',
            image: '/Images/FeaturedStallsImg/driedFishStall.jpg',
        },
        {
            type: 'Dry Goods Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '/Images/FeaturedStallsImg/fruitStall.jpg',
        },
        {
            type: 'Eatery Section',
            description:
                'Efficient inventory and documentation for eatery vendors.',
            image: '/Images/FeaturedStallsImg/eateryStall.jpg',
        },
        {
            type: 'Tobacco Section',
            description:
                'Efficient inventory and documentation for tobacco vendors.',
            image: '/Images/FeaturedStallsImg/tobaccoStall.jpg',
        },
        {
            type: 'Grinding Section',
            description:
                'Efficient inventory and documentation for grinding vendors.',
            image: '/Images/FeaturedStallsImg/fruitStall.jpg',
        },
        {
            type: 'Dried Fish Section',
            description:
                'Efficient inventory and documentation for dried fish vendors.',
            image: '/Images/FeaturedStallsImg/driedFishStall.jpg',
        },
        {
            type: 'Salted Fish Section',
            description:
                'Efficient inventory and documentation for salted fish vendors.',
            image: '/Images/FeaturedStallsImg/fishStall.jpg',
        },
        {
            type: 'Fancy Section',
            description:
                'Efficient inventory and documentation for fancy goods vendors.',
            image: '/Images/FeaturedStallsImg/fruitStall.jpg',
        },
        {
            type: 'Fruit Section',
            description:
                'Efficient inventory and documentation for fruit vendors.',
            image: '/Images/FeaturedStallsImg/fruitStall.jpg',
        },
        {
            type: 'Cafeteria Section',
            description:
                'Efficient inventory and documentation for cafeteria vendors.',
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
                    background: #3b82f6 !important;
                    width: 24px !important;
                    border-radius: 4px !important;
                }
            `}</style>
            <section className="relative border-b border-slate-200 bg-slate-50 py-12 lg:py-14">
                <div
                    className="absolute inset-0 z-0 opacity-40"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='1' fill='%2394a3b8'/%3E%3C/svg%3E")`,
                    }}
                />
                <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
                    <div className="mb-16 text-center">
                        <span className="inline-block px-4 py-1.5 mb-4 text-xs font-bold tracking-widest text-blue-600 uppercase bg-blue-50 rounded-full">
                            Market Directory
                        </span>
                        <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                            Featured{' '}
                            <span className="text-blue-600">Sections</span>
                        </h2>
                        <div className="mt-5 mx-auto w-20 h-1.5 bg-blue-600 rounded-full mb-6" />
                        <p className="max-w-2xl mx-auto text-lg leading-relaxed text-slate-600">
                            Explore a diverse range of market sectors managed
                            with
                            <span className="font-semibold text-slate-900">
                                {' '}
                                precision and efficiency{' '}
                            </span>
                            through the MEEDO digital ecosystem.
                        </p>
                    </div>

                    <div className="relative pb-16">
                        <Swiper
                            modules={[Navigation, Pagination, Autoplay]}
                            spaceBetween={40}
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
                                delay: 3000,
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
                                    <div className="mx-2 flex h-full flex-col rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg overflow-hidden">
                                        <div className="relative h-64 overflow-hidden">
                                            <img
                                                src={section.image}
                                                alt={section.type}
                                                className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                            <div className="absolute bottom-0 left-0 right-0 p-4">
                                                <h3 className="text-lg font-semibold text-white">
                                                    {section.type}
                                                </h3>
                                            </div>
                                        </div>
                                        <div className="p-4 flex-1">
                                            <p className="text-sm text-slate-600">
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
