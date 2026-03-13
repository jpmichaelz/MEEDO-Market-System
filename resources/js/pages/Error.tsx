import { Button } from '@/components/ui/button';
import { Head } from '@inertiajs/react';
import { House } from 'lucide-react';

interface ErrorProps {
    status?: number;
}

export default function Error({ status }: ErrorProps) {
    const title = {
        503: '503: Service Unavailable',
        500: '500: Server Error',
        404: '404: Page Not Found',
        403: '403: Forbidden',
    }[status || 500];

    const description = {
        503: 'Sorry, we are doing some maintenance. Please check back soon.',
        500: 'Whoops, something went wrong on our servers.',
        404: 'Sorry, the page you are looking for could not be found.',
        403: 'Sorry, you are forbidden from accessing this page.',
    }[status || 500];

    return (
        <>
            <Head title={title} />
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">
                            {title}
                        </h1>
                        <p className="text-lg text-gray-600 mb-8">
                            {description}
                        </p>
                        <Button
                            asChild
                            className="inline-flex items-center gap-2"
                        >
                            <a href="/">
                                <House className="h-4 w-4" />
                                Back to Home
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
