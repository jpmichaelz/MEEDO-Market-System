import { useEffect, useRef, useState } from 'react';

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

    // Duplicate sections for seamless looping
    const marqueeSections = [...sections, ...sections];

    const containerRef = useRef<HTMLDivElement>(null);
    const isInteractingRef = useRef(false);
    const isDraggingRef = useRef(false);
    const startXRef = useRef(0);
    const startScrollLeftRef = useRef(0);
    const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let animationFrameId: number;
        const speed = 0.5; // Smooth auto-scroll speed

        const step = () => {
            if (!isInteractingRef.current && container) {
                container.scrollLeft += speed;
                const halfScroll = container.scrollWidth / 2;
                if (halfScroll > 0) {
                    if (container.scrollLeft >= halfScroll) {
                        container.scrollLeft -= halfScroll;
                    } else if (container.scrollLeft <= 0) {
                        container.scrollLeft += halfScroll;
                    }
                }
            }
            animationFrameId = requestAnimationFrame(step);
        };

        animationFrameId = requestAnimationFrame(step);

        return () => {
            cancelAnimationFrame(animationFrameId);
            if (resumeTimeoutRef.current) {
                clearTimeout(resumeTimeoutRef.current);
            }
        };
    }, []);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (resumeTimeoutRef.current) {
            clearTimeout(resumeTimeoutRef.current);
        }
        isInteractingRef.current = true;
        isDraggingRef.current = true;
        setIsDragging(true);
        startXRef.current = e.pageX - (containerRef.current?.offsetLeft || 0);
        startScrollLeftRef.current = containerRef.current?.scrollLeft || 0;
        containerRef.current?.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDraggingRef.current || !containerRef.current) return;
        e.preventDefault();
        const x = e.pageX - containerRef.current.offsetLeft;
        const walk = (x - startXRef.current) * 1.3;
        let targetScroll = startScrollLeftRef.current - walk;

        const halfScroll = containerRef.current.scrollWidth / 2;
        if (halfScroll > 0) {
            if (targetScroll >= halfScroll) {
                targetScroll -= halfScroll;
                startScrollLeftRef.current -= halfScroll;
            } else if (targetScroll < 0) {
                targetScroll += halfScroll;
                startScrollLeftRef.current += halfScroll;
            }
        }
        containerRef.current.scrollLeft = targetScroll;
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        if (isDraggingRef.current) {
            isDraggingRef.current = false;
            setIsDragging(false);
            try {
                containerRef.current?.releasePointerCapture(e.pointerId);
            } catch {
                // Ignore if release failed
            }
        }
        if (resumeTimeoutRef.current) {
            clearTimeout(resumeTimeoutRef.current);
        }
        resumeTimeoutRef.current = setTimeout(() => {
            isInteractingRef.current = false;
        }, 1500);
    };

    const handleMouseEnter = () => {
        isInteractingRef.current = true;
    };

    const handleMouseLeave = () => {
        if (!isDraggingRef.current) {
            isInteractingRef.current = false;
        }
    };

    const handleScroll = () => {
        const container = containerRef.current;
        if (!container) return;
        const halfScroll = container.scrollWidth / 2;
        if (halfScroll > 0) {
            if (container.scrollLeft >= halfScroll) {
                container.scrollLeft -= halfScroll;
            } else if (container.scrollLeft <= 0) {
                container.scrollLeft += halfScroll;
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            containerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            containerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
        } else if (e.key === 'Home') {
            e.preventDefault();
            containerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else if (e.key === 'End') {
            e.preventDefault();
            containerRef.current.scrollTo({
                left: containerRef.current.scrollWidth,
                behavior: 'smooth',
            });
        }
    };

    return (
        <section className="relative border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/40 py-8 sm:py-14 lg:py-16 backdrop-blur-sm overflow-hidden transition-colors duration-300">
            {/* Background Pattern */}
            <div
                className="absolute inset-0 z-0 opacity-25 dark:opacity-10 pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='1' fill='%2394a3b8'/%3E%3C/svg%3E")`,
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 mb-4 sm:mb-8 text-center select-none">
                <span className="inline-block px-2.5 py-0.5 mb-1.5 sm:mb-2 text-[10px] sm:text-xs font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase bg-blue-50 dark:bg-blue-950/60 border border-blue-200/50 dark:border-blue-900/40 rounded-full shadow-2xs">
                    Market Directory
                </span>
                <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                    Featured{' '}
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                        Market Sections
                    </span>
                </h2>
                <div className="mt-1.5 sm:mt-2 mx-auto w-10 sm:w-16 h-0.5 sm:h-1 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500 rounded-full mb-2.5 sm:mb-4 shadow-2xs" />
                <p className="max-w-2xl mx-auto text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 px-2">
                    Explore a diverse range of market sectors managed with{' '}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                        precision and efficiency
                    </span>{' '}
                    through the MEEDO digital ecosystem.
                </p>
            </div>

            {/* Draggable Marquee Track with gradient fade edges */}
            <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
                <div
                    ref={containerRef}
                    tabIndex={0}
                    role="region"
                    aria-label="Featured market sections and stall categories. Use left and right arrow keys to scroll."
                    onKeyDown={handleKeyDown}
                    onFocus={() => {
                        isInteractingRef.current = true;
                    }}
                    onBlur={() => {
                        isInteractingRef.current = false;
                    }}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    onScroll={handleScroll}
                    className={`flex w-full overflow-x-auto no-scrollbar select-none touch-pan-x py-1.5 sm:py-2 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl ${
                        isDragging ? 'cursor-grabbing' : 'cursor-grab'
                    }`}
                    style={{
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        WebkitOverflowScrolling: 'touch',
                    }}
                >
                    <div className="flex w-max gap-2.5 sm:gap-5 px-3">
                        {marqueeSections.map((section, idx) => (
                            <div
                                key={`${section.type}-${idx}`}
                                className="group relative w-[160px] xs:w-[175px] sm:w-[260px] md:w-[290px] flex-shrink-0 flex flex-col rounded-xl sm:rounded-2xl bg-white/95 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-2xs transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-blue-500/40 dark:hover:border-blue-500/50 overflow-hidden select-none"
                            >
                                <div className="relative h-28 sm:h-44 overflow-hidden pointer-events-none">
                                    <img
                                        src={section.image}
                                        alt={section.type}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none select-none"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />

                                    <div className="absolute top-2 sm:top-3 left-2 sm:left-3">
                                        <span className="inline-flex items-center px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-full text-[9px] sm:text-[11px] font-semibold bg-blue-600/90 text-white backdrop-blur-md shadow-xs">
                                            {section.badge}
                                        </span>
                                    </div>

                                    <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-4">
                                        <h3 className="text-xs sm:text-base font-bold text-white tracking-tight line-clamp-1">
                                            {section.type}
                                        </h3>
                                    </div>
                                </div>
                                <div className="p-2 sm:p-3.5 flex-1 flex flex-col justify-between pointer-events-none select-none">
                                    <p className="text-[11px] sm:text-xs leading-snug sm:leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                                        {section.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
