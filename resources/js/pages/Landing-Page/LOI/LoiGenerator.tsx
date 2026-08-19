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
    fetchBarangays,
    fetchCitiesMunicipalities,
    fetchProvinces,
    type LocationItem,
} from '@/data/locations';
import type { LoiFormData, LoiPageProps } from '@/types/loi-types';
import { generateLoiBody, handlePrintAction } from './LoiHandler';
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

    const [currentStep, setCurrentStep] = useState(1);
    const [isPrinting, setIsPrinting] = useState(false);
    const [hasDownloaded, setHasDownloaded] = useState(false);
    const [downloadedFormat, setDownloadedFormat] = useState<'pdf' | 'docx'>(
        'pdf',
    );

    // PSGC Location Selector State
    const [usePsgc, setUsePsgc] = useState(true);
    const [selectedProvince, setSelectedProvince] = useState('104300000'); // Misamis Oriental
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedBarangay, setSelectedBarangay] = useState('');
    const [streetDetail, setStreetDetail] = useState('');

    const [provinces, setProvinces] = useState<LocationItem[]>([]);
    const [cities, setCities] = useState<LocationItem[]>([]);
    const [barangays, setBarangays] = useState<LocationItem[]>([]);
    const [isLoadingLocations, setIsLoadingLocations] = useState(false);

    const { data, setData } = useForm<LoiFormData>({
        recipient:
            `${authUser?.first_name || ''} ${authUser?.last_name || ''}`.trim(),
        address: authUser?.vendor?.address || '',
        stallLocation: establishments.length > 0 ? establishments[0].name : '',
        section: sections.length > 0 ? sections[0].section_name : '',
    });

    // Fetch provinces & default to Region 10
    useEffect(() => {
        fetchProvinces('100000000')
            .then(setProvinces)
            .catch(() => {});
    }, []);

    // Fetch cities for selected province
    useEffect(() => {
        if (!selectedProvince) return;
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
    }, [selectedProvince]);

    // Fetch barangays for selected city
    useEffect(() => {
        if (!selectedCity) {
            setBarangays([]);
            return;
        }
        setIsLoadingLocations(true);
        fetchBarangays(selectedCity)
            .then(setBarangays)
            .catch(() => {})
            .finally(() => setIsLoadingLocations(false));
    }, [selectedCity]);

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
    const isPublicMarket =
        data.stallLocation === 'Balingasag Public Market' ||
        data.stallLocation === 'public_market';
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

    const handlePrint = async () => {
        await handleDownload('pdf');
    };

    const currentDateFormatted = new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

    return (
        <div className="min-h-[100dvh] bg-slate-200/60 text-slate-900 flex flex-col justify-between selection:bg-blue-600 selection:text-white">
            <Head title="Generate LOI - Public Market Application" />

            <main className="py-3 sm:py-5 px-3 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full flex-1 flex flex-col space-y-3 sm:space-y-4">
                {/* Top Navigation Bar */}
                <div className="flex items-center justify-between">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-lg bg-white hover:bg-slate-100/80 border border-slate-300/80 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 shadow-2xs transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                        <ArrowLeft className="h-4 w-4 text-slate-500" />
                        <span>Back to Home</span>
                    </Link>
                </div>

                {/* Compact Friendly Header Banner */}
                <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 px-4 py-3 sm:px-5 sm:py-3.5 text-white shadow-sm">
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-1.5">
                        <div>
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wider backdrop-blur-md mb-1 border border-white/20">
                                <Sparkles className="h-3 w-3 text-yellow-300 animate-pulse" />
                                Easy Letter Helper
                            </div>
                            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                                Create Your Market Stall Application Letter
                            </h1>
                            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl leading-snug">
                                Fill out 2 simple steps to instantly create and
                                print your official Letter of Intent.
                            </p>
                        </div>
                    </div>
                </div>

                {/* 2-Column Wizard Body Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-start">
                    {/* Left Stepper Sidebar Panel */}
                    <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-2.5 sm:p-4 shadow-2xs lg:sticky lg:top-4">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-1 hidden lg:block">
                            Simple Steps
                        </h2>
                        <nav
                            aria-label="Progress Stepper"
                            className="grid grid-cols-3 lg:flex lg:flex-col gap-2"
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
                                        className={`relative flex flex-col sm:flex-row lg:flex-row items-center text-center sm:text-left lg:text-left gap-1.5 sm:gap-3 p-2 sm:p-3 rounded-lg border transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 ${
                                            isActive
                                                ? 'bg-blue-50 border-blue-500 shadow-2xs ring-1 ring-blue-400/30'
                                                : isCompleted
                                                  ? 'bg-emerald-50 border-emerald-400 cursor-pointer hover:bg-emerald-100/50'
                                                  : 'bg-slate-50 border-slate-200/70 opacity-60 cursor-not-allowed'
                                        }`}
                                    >
                                        <div
                                            className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md text-xs sm:text-sm font-bold transition-all ${
                                                isCompleted
                                                    ? 'bg-emerald-600 text-white shadow-2xs'
                                                    : isActive
                                                      ? 'bg-blue-600 text-white shadow-2xs'
                                                      : 'bg-slate-200 text-slate-600'
                                            }`}
                                        >
                                            {isCompleted ? (
                                                <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                            ) : (
                                                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <span className="text-[9px] sm:text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
                                                Step 0{step.id}
                                            </span>
                                            <p className="text-[11px] sm:text-xs lg:text-sm font-bold text-slate-800 truncate">
                                                <span className="hidden sm:inline">
                                                    {step.title}
                                                </span>
                                                <span className="sm:hidden">
                                                    {step.shortTitle}
                                                </span>
                                            </p>
                                            <p className="text-[11px] text-slate-500 truncate hidden lg:block">
                                                {step.description}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Right Step Content Main Container */}
                    <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col min-h-[380px]">
                        <div className="p-4 sm:p-6 flex-1 overflow-y-auto">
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

                        {/* Navigation Footer */}
                        <div className="bg-slate-50 border-t border-slate-200 px-5 py-4 flex items-center justify-between shrink-0">
                            <button
                                type="button"
                                onClick={handlePrev}
                                disabled={currentStep === 1}
                                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 ${
                                    currentStep === 1
                                        ? 'opacity-30 cursor-not-allowed text-slate-400'
                                        : 'text-slate-700 hover:bg-slate-200/60'
                                }`}
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Previous
                            </button>

                            {currentStep < STEPS.length ? (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    disabled={
                                        (currentStep === 1 && !isStep1Valid) ||
                                        (currentStep === 2 && !isStep2Valid)
                                    }
                                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-xs sm:text-sm font-medium transition-all shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <span>Next Step</span>
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handlePrint}
                                    disabled={isPrinting}
                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-xs sm:text-sm font-medium transition-all shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-50"
                                >
                                    <Download className="h-4 w-4" />
                                    <span>
                                        {isPrinting
                                            ? 'Downloading PDF...'
                                            : 'Download & Complete'}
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
