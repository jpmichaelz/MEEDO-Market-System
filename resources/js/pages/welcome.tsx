import About from '@/components/landing-page/About';
import Mission from '@/components/landing-page/AboutDropdown/Mission';
import Vision from '@/components/landing-page/AboutDropdown/Vision';
import CallToAction from '@/components/landing-page/CallToAction';
import FeatureStall from '@/components/landing-page/FeatureStall';
import Footer from '@/components/landing-page/Footer';
import Header from '@/components/landing-page/Header';
import HeroBanner from '@/components/landing-page/HeroBanner';
import Services from '@/components/landing-page/Services';
import { Head } from '@inertiajs/react';

const LandingPage = () => {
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

            {/* Mission Section */}
            <Mission />

            {/* Vision Section */}
            <Vision />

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
