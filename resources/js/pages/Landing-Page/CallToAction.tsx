import { register } from '@/routes';
import { Link } from '@inertiajs/react';
import { Button } from '../../components/ui/button';

export default function CallToAction() {
    return (
        <section className="bg-blue-800 py-20">
            <div className="mx-auto max-w-4xl px-6 text-center sm:px-8 lg:px-12">
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Ready to start your business journey?
                </h2>
                <p className="mt-4 text-lg text-blue-100">
                    Join hundreds of successful vendors in our modernized public
                    market.
                </p>
                <div className="mt-10 flex justify-center gap-4">
                    <Link href={register().url}>
                        <Button className="h-12 rounded-full bg-white px-8 text-blue-600 shadow-lg transition hover:bg-blue-50">
                            Create Vendor Account
                        </Button>
                    </Link>
                </div>
            </div>
        </section>
    );
}
