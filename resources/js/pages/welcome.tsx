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
        <div className="min-h-screen bg-background font-sans text-foreground selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
            <Head title="MEEDO"></Head>

            {/* Header Section */}
            <Header />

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

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default LandingPage;
