import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Download,
    FileText,
    MapPin,
    Sparkles,
    User,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
    BALINGASAG_BARANGAYS,
    fetchBarangays,
    fetchCitiesMunicipalities,
    MISAMIS_ORIENTAL_CITIES,
    REGION_10_PROVINCES,
    type LocationItem,
} from '@/data/locations';
import type { LoiFormData, LoiPageProps } from '@/types/loi-types';
import { generateLoiBody, handlePrintAction, isMarketEstablishment } from './LoiHandler';
import Step1UserDetails from './steps/Step1UserDetails';
import Step2StallSelection from './steps/Step2StallSelection';
import Step3ReviewDownload from './steps/Step3ReviewDownload';

const STEPS = [
    {
        id: 1,
        title: 'Your Name & Address',
        shortTitle: 'Your Details',
        description: 'Enter your personal information',
        icon: User,
    },
    {
        id: 2,
        title: 'Choose Stall & Section',
        shortTitle: 'Stall Location',
        description: 'Select where you want to rent',
        icon: MapPin,
    },
    {
        id: 3,
        title: 'Review & Print Letter',
        shortTitle: 'Print Letter',
        description: 'Check your letter & save as PDF',
        icon: FileText,
    },
];

export default function LoiGenerator() {
    const page = usePage<LoiPageProps>();
    const authUser = page.props.auth?.user;
    const establishments = page.props.establishments || [];
    const sections = page.props.sections || [];

    const defaultEstablishment =
        establishments.length > 0 ? establishments[0].name : '';
    const isDefaultPublicMarket = isMarketEstablishment(defaultEstablishment);

    const [currentStep, setCurrentStep] = useState(1);
    const [isPrinting, setIsPrinting] = useState(false);
    const [hasDownloaded, setHasDownloaded] = useState(false);
    const [downloadedFormat, setDownloadedFormat] = useState<'pdf' | 'docx'>(
        'pdf',
    );

    // PSGC Location Selector State - pre-seeded for 0ms instant loading
    const [usePsgc, setUsePsgc] = useState(true);
    const [selectedProvince, setSelectedProvince] = useState('104300000'); // Misamis Oriental
    const [selectedCity, setSelectedCity] = useState('104302000'); // Balingasag
    const [selectedBarangay, setSelectedBarangay] = useState('');
    const [streetDetail, setStreetDetail] = useState('');

    const [provinces, setProvinces] =
        useState<LocationItem[]>(REGION_10_PROVINCES);
    const [cities, setCities] = useState<LocationItem[]>(
        MISAMIS_ORIENTAL_CITIES,
    );
    const [barangays, setBarangays] =
        useState<LocationItem[]>(BALINGASAG_BARANGAYS);
    const [isLoadingLocations, setIsLoadingLocations] = useState(false);

    const { data, setData } = useForm<LoiFormData>({
        recipient:
            `${authUser?.first_name || ''} ${authUser?.last_name || ''}`.trim(),
        address: authUser?.vendor?.address || '',
        stallLocation: defaultEstablishment,
        section:
            isDefaultPublicMarket && sections.length > 0
                ? sections[0].section_name
                : '',
    });

    // Fetch cities for selected province when changed
    useEffect(() => {
        if (!selectedProvince) {
            setCities([]);
            setBarangays([]);
            return;
        }
        if (selectedProvince === '104300000' && cities.length > 1) return;

        setIsLoadingLocations(true);
        fetchCitiesMunicipalities(selectedProvince)
            .then((res) => {
                setCities(res);
                const balingasag = res.find((c) =>
                    c.name.toLowerCase().includes('balingasag'),
                );
                if (balingasag) {
                    setSelectedCity(balingasag.code);
                } else if (res.length > 0) {
                    setSelectedCity(res[0].code);
                }
            })
            .catch(() => {})
            .finally(() => setIsLoadingLocations(false));
    }, [selectedProvince, cities.length]);

    // Fetch barangays for selected city when changed
    useEffect(() => {
        if (!selectedCity) {
            setBarangays([]);
            return;
        }
        if (selectedCity === '104302000' && barangays.length > 0) return;

        setIsLoadingLocations(true);
        fetchBarangays(selectedCity)
            .then(setBarangays)
            .catch(() => {})
            .finally(() => setIsLoadingLocations(false));
    }, [selectedCity, barangays.length]);

    // Auto-update address when PSGC fields change
    useEffect(() => {
        if (!usePsgc) return;

        const provinceObj = provinces.find((p) => p.code === selectedProvince);
        const cityObj = cities.find((c) => c.code === selectedCity);
        const barangayObj = barangays.find((b) => b.code === selectedBarangay);

        const parts = [
            streetDetail.trim(),
            barangayObj ? `Brgy. ${barangayObj.name}` : '',
            cityObj ? cityObj.name : '',
            provinceObj ? provinceObj.name : '',
        ].filter(Boolean);

        if (parts.length > 0) {
            setData('address', parts.join(', '));
        }
    }, [
        usePsgc,
        selectedProvince,
        selectedCity,
        selectedBarangay,
        streetDetail,
        provinces,
        cities,
        barangays,
        setData,
    ]);

    const loiGeneratedBody = useMemo(() => generateLoiBody(data), [data]);

    const isStep1Valid = Boolean(data.recipient.trim() && data.address.trim());
    const isPublicMarket = isMarketEstablishment(data.stallLocation);
    const isStep2Valid = Boolean(
        data.stallLocation && (!isPublicMarket || data.section),
    );

    const handleNext = () => {
        if (currentStep === 1 && !isStep1Valid) return;
        if (currentStep === 2 && !isStep2Valid) return;
        setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    };

    const handlePrev = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    };

    const handleDownload = async (format: 'pdf' | 'docx' = 'pdf') => {
        setDownloadedFormat(format);
        await handlePrintAction(data, loiGeneratedBody, setIsPrinting, format);
        setHasDownloaded(true);
    };

    const handleGenerateAndDownload = async () => {
        if (!isStep2Valid) return;
        setCurrentStep(3);
        setDownloadedFormat('pdf');
        setHasDownloaded(true);
        await handlePrintAction(data, loiGeneratedBody, setIsPrinting, 'pdf');
    };

    const handlePrint = async () => {
        await handleDownload('pdf');
    };

    const currentDateFormatted = new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

    return (
        <div className="min-h-[100dvh] bg-slate-100/80 text-slate-900 flex flex-col justify-between selection:bg-blue-600 selection:text-white font-sans">
            <Head title="Generate LOI - Public Market Application" />

            {/* Skip Link */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-white text-xs font-semibold"
            >
                Skip to main content
            </a>

            <main id="main-content" tabIndex={-1} className="py-3 sm:py-6 px-3.5 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full flex-1 flex flex-col space-y-3 sm:space-y-4 focus:outline-hidden">
                {/* Top Navigation & Status Bar */}
                <div className="flex items-center justify-between">
                    <Link
                        href="/"
                        prefetch
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-white border border-slate-300 hover:border-blue-500 text-slate-700 hover:text-blue-600 px-3.5 py-2 text-xs sm:text-sm font-semibold shadow-2xs hover:shadow-xs active:scale-95 transition-all duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[38px] cursor-pointer"
                    >
                        <ArrowLeft className="h-4 w-4 text-slate-500 group-hover:text-blue-600" />
                        <span>Back to Home</span>
                    </Link>

                    {/* Mobile Step Badge */}
                    <div className="lg:hidden text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-full shadow-2xs">
                        Step{' '}
                        <span className="text-blue-600 font-bold">
                            {currentStep}
                        </span>{' '}
                        of {STEPS.length}
                    </div>
                </div>

                {/* Compact Header Banner */}
                <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 px-4 py-3 sm:px-6 sm:py-4 text-white shadow-xs">
                    <div className="relative z-10 space-y-1">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wider backdrop-blur-md border border-white/20">
                            <Sparkles className="h-3 w-3 text-amber-300 animate-pulse" />
                            MEEDO Letter of Intent
                        </div>
                        <h1 className="text-base sm:text-xl font-bold tracking-tight text-white">
                            Create Stall Application Letter
                        </h1>
                        <p className="text-xs sm:text-sm text-blue-100 max-w-2xl leading-snug">
                            Fill out the required information to generate and
                            download your official Letter of Intent.
                        </p>
                    </div>
                </div>

                {/* Mobile Stepper Bar (visible on < lg) */}
                <div className="lg:hidden bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs">
                    <div className="grid grid-cols-3 gap-1.5">
                        {STEPS.map((step) => {
                            const Icon = step.icon;
                            const isActive = currentStep === step.id;
                            const isCompleted = currentStep > step.id;

                            return (
                                <button
                                    key={step.id}
                                    type="button"
                                    onClick={() => {
                                        if (isCompleted)
                                            setCurrentStep(step.id);
                                    }}
                                    disabled={!isCompleted && !isActive}
                                    className={`flex items-center justify-center gap-1.5 py-2 px-1.5 rounded-lg border text-center transition-all duration-150 ${
                                        isActive
                                            ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold ring-1 ring-blue-400/30 shadow-2xs'
                                            : isCompleted
                                              ? 'bg-emerald-50 border-emerald-300 hover:border-emerald-400 text-emerald-700 font-semibold cursor-pointer hover:bg-emerald-100/60 active:scale-[0.99]'
                                              : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                                    }`}
                                >
                                    <div
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                            isCompleted
                                                ? 'bg-emerald-600 text-white'
                                                : isActive
                                                  ? 'bg-blue-600 text-white'
                                                  : 'bg-slate-200 text-slate-500'
                                        }`}
                                    >
                                        {isCompleted ? (
                                            <CheckCircle2 className="h-3 w-3" />
                                        ) : (
                                            step.id
                                        )}
                                    </div>
                                    <span className="text-[11px] truncate">
                                        {step.shortTitle}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 2-Column Wizard Layout for Desktop, Stacked for Mobile */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-start">
                    {/* Desktop Stepper Sidebar */}
                    <div className="hidden lg:block lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs lg:sticky lg:top-4">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 px-1">
                            Application Steps
                        </h2>
                        <nav
                            aria-label="Progress Stepper"
                            className="flex flex-col gap-2.5"
                        >
                            {STEPS.map((step) => {
                                const Icon = step.icon;
                                const isActive = currentStep === step.id;
                                const isCompleted = currentStep > step.id;

                                return (
                                    <button
                                        key={step.id}
                                        type="button"
                                        onClick={() => {
                                            if (isCompleted)
                                                setCurrentStep(step.id);
                                        }}
                                        disabled={!isCompleted && !isActive}
                                        className={`relative flex items-center text-left gap-3 p-3 rounded-lg border transition-all duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 ${
                                            isActive
                                                ? 'bg-blue-50 border-blue-500 shadow-2xs ring-1 ring-blue-400/30'
                                                : isCompleted
                                                  ? 'bg-emerald-50/70 border-emerald-300 hover:border-emerald-500 cursor-pointer hover:bg-emerald-100/60 hover:shadow-xs active:scale-[0.99]'
                                                  : 'bg-slate-50 border-slate-200/70 opacity-60 cursor-not-allowed'
                                        }`}
                                    >
                                        <div
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                                                isCompleted
                                                    ? 'bg-emerald-600 text-white shadow-2xs'
                                                    : isActive
                                                      ? 'bg-blue-600 text-white shadow-2xs'
                                                      : 'bg-slate-200 text-slate-600'
                                            }`}
                                        >
                                            {isCompleted ? (
                                                <CheckCircle2 className="h-4 w-4" />
                                            ) : (
                                                <Icon className="h-4 w-4" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
                                                Step 0{step.id}
                                            </span>
                                            <p className="text-xs lg:text-sm font-bold text-slate-800 truncate">
                                                {step.title}
                                            </p>
                                            <p className="text-[11px] text-slate-500 truncate">
                                                {step.description}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Step Content Card */}
                    <div className="lg:col-span-8 bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col min-h-[360px]">
                        <div className="p-4 sm:p-6 lg:p-7 flex-1">
                            <AnimatePresence mode="wait">
                                {currentStep === 1 && (
                                    <motion.div
                                        key="step1"
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.15 }}
                                    >
                                        <Step1UserDetails
                                            data={data}
                                            setData={setData}
                                            usePsgc={usePsgc}
                                            setUsePsgc={setUsePsgc}
                                            selectedCity={selectedCity}
                                            setSelectedCity={setSelectedCity}
                                            selectedBarangay={selectedBarangay}
                                            setSelectedBarangay={
                                                setSelectedBarangay
                                            }
                                            streetDetail={streetDetail}
                                            setStreetDetail={setStreetDetail}
                                            cities={cities}
                                            barangays={barangays}
                                            isLoadingLocations={
                                                isLoadingLocations
                                            }
                                        />
                                    </motion.div>
                                )}

                                {currentStep === 2 && (
                                    <motion.div
                                        key="step2"
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.15 }}
                                    >
                                        <Step2StallSelection
                                            data={data}
                                            setData={setData}
                                            establishments={establishments}
                                            sections={sections}
                                            isPublicMarket={isPublicMarket}
                                        />
                                    </motion.div>
                                )}

                                {currentStep === 3 && (
                                    <motion.div
                                        key="step3"
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.15 }}
                                    >
                                        <Step3ReviewDownload
                                            data={data}
                                            loiGeneratedBody={loiGeneratedBody}
                                            currentDateFormatted={
                                                currentDateFormatted
                                            }
                                            isPrinting={isPrinting}
                                            hasDownloaded={hasDownloaded}
                                            setHasDownloaded={setHasDownloaded}
                                            downloadedFormat={downloadedFormat}
                                            handleDownload={handleDownload}
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Navigation Footer Toolbar */}
                        <div className="bg-slate-50/90 border-t border-slate-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3 shrink-0">
                            <button
                                type="button"
                                onClick={handlePrev}
                                disabled={currentStep === 1}
                                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[44px] ${
                                    currentStep === 1
                                        ? 'opacity-30 cursor-not-allowed text-slate-400'
                                        : 'text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-100/80 shadow-2xs hover:shadow-xs active:scale-[0.99] cursor-pointer'
                                }`}
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>Previous</span>
                            </button>

                            {currentStep === 1 ? (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    disabled={!isStep1Valid}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-150 shadow-xs hover:shadow-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[44px]"
                                >
                                    <span>Next: Choose Stall</span>
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            ) : currentStep === 2 ? (
                                <button
                                    type="button"
                                    onClick={handleGenerateAndDownload}
                                    disabled={!isStep2Valid || isPrinting}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white px-5 py-2.5 text-xs sm:text-sm font-bold transition-all duration-150 shadow-xs hover:shadow-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[44px]"
                                >
                                    <Download className="h-4 w-4" />
                                    <span>
                                        {isPrinting
                                            ? 'Downloading PDF...'
                                            : 'Generate & Download PDF'}
                                    </span>
                                </button>
                            ) : hasDownloaded ? (
                                <div className="flex items-center gap-2 sm:gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => handleDownload('pdf')}
                                        disabled={isPrinting}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 active:scale-[0.99] text-slate-700 font-semibold px-3 sm:px-4 py-2.5 text-xs sm:text-sm shadow-2xs hover:shadow-xs transition-all min-h-[44px] cursor-pointer disabled:opacity-50"
                                    >
                                        <Download className="h-4 w-4 text-slate-500" />
                                        <span className="hidden sm:inline">
                                            {isPrinting
                                                ? 'Downloading...'
                                                : 'Download Again'}
                                        </span>
                                        <span className="sm:hidden">
                                            {isPrinting ? '...' : 'Download'}
                                        </span>
                                    </button>

                                    <Link
                                        href="/register"
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold transition-all duration-150 shadow-xs hover:shadow-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 min-h-[44px] cursor-pointer"
                                    >
                                        <span>Proceed to Registration</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handlePrint}
                                    disabled={isPrinting}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white px-5 py-2.5 text-xs sm:text-sm font-bold transition-all duration-150 shadow-xs hover:shadow-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-50 cursor-pointer min-h-[44px]"
                                >
                                    <Download className="h-4 w-4" />
                                    <span>
                                        {isPrinting
                                            ? 'Downloading PDF...'
                                            : 'Download PDF'}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
