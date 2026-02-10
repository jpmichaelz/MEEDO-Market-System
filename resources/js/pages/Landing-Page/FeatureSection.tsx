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
            image: '#',
        },
        {
            type: 'Vegetable Section',
            description:
                'Locally sourced produce with digital stall monitoring.',
            image: '#',
        },
        {
            type: 'Fish Section',
            description:
                'Seafood stalls managed with compliance and renewal records.',
            image: '#',
        },
        {
            type: 'Grocery Section',
            description:
                'Dry and packaged goods tracked under one digital system.',
            image: '#',
        },
        {
            type: 'Dry Goods Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
        {
            type: 'Eatery Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
        {
            type: 'Tobacco Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
        {
            type: 'Grinding Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
        {
            type: 'Dried Fish Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
        {
            type: 'Salted Fish Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
        {
            type: 'Fancy Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
        {
            type: 'Fruit Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
        {
            type: 'Cafeteria Section',
            description:
                'Efficient inventory and documentation for dry goods vendors.',
            image: '#',
        },
    ];
    return (
        <>
            <style>{`
                .swiper-pagination {
                    bottom: -48px !important;
                    top: auto !important;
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
                    <div className="mb-12 text-center">
                        <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                            Featured Sections
                        </h2>
                        <p className="mt-3 text-slate-600">
                            Explore different types of Sections managed
                            efficiently through MEEDO.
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
                                    <div className="mx-2 flex h-full flex-col rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                                        <img
                                            src={section.image}
                                            alt={section.type}
                                            className="mb-4 h-48 w-full rounded-xl object-cover lg:h-40"
                                        />
                                        <h3 className="text-lg font-semibold text-slate-900">
                                            {section.type}
                                        </h3>
                                        <p className="mt-2 text-sm text-slate-600">
                                            {section.description}
                                        </p>
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>

                        {/* Custom Navigation Arrows */}
                        <button className="swiper-button-prev-custom absolute top-1/2 left-0 z-10 -translate-x-12 -translate-y-1/2 rounded-full bg-white p-3 shadow-lg transition-all hover:scale-110 hover:bg-slate-100">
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
                        <button className="swiper-button-next-custom absolute top-1/2 right-0 z-10 translate-x-12 -translate-y-1/2 rounded-full bg-white p-3 shadow-lg transition-all hover:scale-110 hover:bg-slate-100">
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
