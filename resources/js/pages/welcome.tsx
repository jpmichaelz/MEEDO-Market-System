import { Head } from '@inertiajs/react';

import About from '@/pages/Landing-Page/About';
import CallToAction from '@/pages/Landing-Page/CallToAction';
import FeaturedSection from '@/pages/Landing-Page/FeatureSection';
import Footer from '@/pages/Landing-Page/Footer';
import Header from '@/pages/Landing-Page/Header';
import HeroBanner from '@/pages/Landing-Page/HeroBanner';
import Services from '@/pages/Landing-Page/Services';
import FAQ from './Landing-Page/FAQ';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-background dark:bg-slate-950 font-sans text-foreground dark:text-slate-100 selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-900/60 dark:selection:text-blue-200 overflow-x-hidden">
            <Head title="MEEDO"></Head>

            {/* Accessible Skip Link */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-white text-xs font-semibold"
            >
                Skip to main content
            </a>

            {/* Header Section */}
            <Header />

            <main id="main-content" tabIndex={-1} className="focus:outline-hidden">
                {/* Hero Section */}
                <HeroBanner />

                {/* About Section */}
                <About />

                {/* Featured Stalls Section */}
                <FeaturedSection />

                {/* Services Section */}
                <Services />

                {/* FAQ Section */}
                <FAQ />

                {/* CTA Section */}
                <CallToAction />
            </main>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default LandingPage;
