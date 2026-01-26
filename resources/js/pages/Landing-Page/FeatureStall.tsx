export default function FeatureStall() {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };
    return (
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
                        Featured Stalls
                    </h2>
                    <p className="mt-3 text-slate-600">
                        Explore different types of stalls managed efficiently
                        through MEEDO.
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {[
                        {
                            type: 'Meat Stall',
                            description:
                                'Fresh cuts handled daily with proper sanitation tracking.',
                            image: '/Images/stalls/meat.jpg',
                        },
                        {
                            type: 'Vegetable Stall',
                            description:
                                'Locally sourced produce with digital stall monitoring.',
                            image: '/Images/stalls/vegetables.jpg',
                        },
                        {
                            type: 'Fish Shop',
                            description:
                                'Seafood stalls managed with compliance and renewal records.',
                            image: '/Images/stalls/fish.jpg',
                        },
                        {
                            type: 'Grocery Stall',
                            description:
                                'Dry and packaged goods tracked under one digital system.',
                            image: '/Images/stalls/grocery.jpg',
                        },
                        {
                            type: 'Dry Goods Stall',
                            description:
                                'Efficient inventory and documentation for dry goods vendors.',
                            image: '/Images/stalls/dry-goods.jpg',
                        },
                    ].map((stall, i) => (
                        <div
                            key={i}
                            className="rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                            <img
                                src={stall.image}
                                alt={stall.type}
                                className="mb-4 h-48 w-full rounded-xl object-cover lg:h-40"
                            />

                            <h3 className="text-lg font-semibold text-slate-900">
                                {stall.type}
                            </h3>

                            <p className="mt-2 text-sm text-slate-600">
                                {stall.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
