import About from '@/pages/Landing-Page/About';
import CallToAction from '@/pages/Landing-Page/CallToAction';
import FeatureStall from '@/pages/Landing-Page/FeatureStall';
import Footer from '@/pages/Landing-Page/Footer';
import Header from '@/pages/Landing-Page/Header';
import HeroBanner from '@/pages/Landing-Page/HeroBanner';
import Services from '@/pages/Landing-Page/Services';
import { Head, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

const LandingPage = () => {
    const { url } = usePage();

    useEffect(() => {
        // Handle hash navigation - scroll to section after page loads
        const hash = window.location.hash;
        if (hash) {
            // Small delay to ensure page is fully rendered
            setTimeout(() => {
                const element = document.querySelector(hash);
                if (element) {
                    const headerOffset = 80; // Account for fixed header
                    const elementPosition = element.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth',
                    });
                }
            }, 100);
        }
    }, [url]);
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
        <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
            <Head title="MEEDO | Modern Public Market System"></Head>

            {/* Header Section */}
            <Header />

            {/* Hero Section */}
            <HeroBanner />

            {/* Featured Stalls Section */}
            <FeatureStall />

            {/* About Section */}
            <About />

            {/* Services Section */}
            <Services />

            {/* CTA Section */}
            <CallToAction />

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default LandingPage;
