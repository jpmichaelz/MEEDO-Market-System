import About from '@/pages/Landing-Page/About';
import CallToAction from '@/pages/Landing-Page/CallToAction';
import FeaturedSection from '@/pages/Landing-Page/FeatureSection';
import Footer from '@/pages/Landing-Page/Footer';
import Header from '@/pages/Landing-Page/Header';
import HeroBanner from '@/pages/Landing-Page/HeroBanner';
import Services from '@/pages/Landing-Page/Services';
import { Head } from '@inertiajs/react';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
            <Head title="MEEDO | Modern Public Market System"></Head>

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

            {/* CTA Section */}
            <CallToAction />

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default LandingPage;
