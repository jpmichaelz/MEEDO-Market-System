import type { LocationItem } from '@/data/locations';
import { CheckCircle2, User } from 'lucide-react';
import type { FormData } from '../../../Vendor/Letter-of-Intent/type';

interface Step1UserDetailsProps {
    data: FormData;
    setData: (key: keyof FormData, value: any) => void;
    usePsgc: boolean;
    setUsePsgc: (val: boolean) => void;
    selectedCity: string;
    setSelectedCity: (val: string) => void;
    selectedBarangay: string;
    setSelectedBarangay: (val: string) => void;
    streetDetail: string;
    setStreetDetail: (val: string) => void;
    cities: LocationItem[];
    barangays: LocationItem[];
    isLoadingLocations: boolean;
}

export default function Step1UserDetails({
    data,
    setData,
    usePsgc,
    setUsePsgc,
    selectedCity,
    setSelectedCity,
    selectedBarangay,
    setSelectedBarangay,
    streetDetail,
    setStreetDetail,
    cities,
    barangays,
    isLoadingLocations,
}: Step1UserDetailsProps) {
    return (
        <div className="space-y-4 max-w-xl mx-auto">
            <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-600" />
                    Step 1: Your Personal Information
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                    Please type your complete name and address as you want them to appear on your official letter.
                </p>
            </div>

            <div className="space-y-4">
                <div>
                    <label
                        htmlFor="applicant-name"
                        className="block text-xs font-bold text-slate-800 mb-1"
                    >
                        Your Complete Full Name{' '}
                        <span className="text-rose-500" aria-hidden="true">
                            *
                        </span>
                    </label>
                    <input
                        id="applicant-name"
                        type="text"
                        required
                        aria-required="true"
                        placeholder="Type your full name here (e.g., Juan Dela Cruz)"
                        value={data.recipient}
                        onChange={(e) => setData('recipient', e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600/20 transition-all font-medium"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                        Example: Juan Dela Cruz
                    </p>
                </div>

                <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-100 pb-2">
                        <div>
                            <label className="block text-xs sm:text-sm font-bold text-slate-900">
                                Your Home Address / Inyong Adress{' '}
                                <span className="text-rose-500" aria-hidden="true">
                                    *
                                </span>
                            </label>
                            <p className="text-[11px] text-slate-500">
                                Pilia ang imong Lungsod ug Barangay sa ubos (Select your Town and Barangay)
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setUsePsgc(!usePsgc)}
                            className="self-start sm:self-auto text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline transition-colors py-0.5"
                        >
                            {usePsgc
                                ? '✍️ Type full address manually'
                                : '📍 Select Town & Barangay from list'}
                        </button>
                    </div>

                    {usePsgc ? (
                        <div className="space-y-4 bg-slate-50/80 p-4 rounded-xl border border-slate-200 shadow-2xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                {/* City / Municipality */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-800">
                                        1. Lungsod / Syudad (Town / City){' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        value={selectedCity}
                                        onChange={(e) => {
                                            setSelectedCity(e.target.value);
                                            setSelectedBarangay('');
                                        }}
                                        disabled={isLoadingLocations || !cities.length}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 font-semibold shadow-2xs disabled:opacity-50"
                                    >
                                        {cities.map((c) => (
                                            <option key={c.code} value={c.code}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Barangay */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-800">
                                        2. Barangay <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        value={selectedBarangay}
                                        onChange={(e) => setSelectedBarangay(e.target.value)}
                                        disabled={isLoadingLocations || !barangays.length}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 font-semibold shadow-2xs disabled:opacity-50"
                                    >
                                        <option value="">Select Barangay</option>
                                        {barangays.map((b) => (
                                            <option key={b.code} value={b.code}>
                                                {b.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* House / Street / Zone Details (Optional) */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="block text-xs font-bold text-slate-800">
                                        3. Zone / Purok / Street Name
                                    </label>
                                    <span className="text-[11px] font-semibold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded">
                                        Optional (Pwede pasagdan nga walay sulod)
                                    </span>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Optional: Ipahiangay ang Zone o Purok (e.g., Zone 4, Purok 2)"
                                    value={streetDetail}
                                    onChange={(e) => setStreetDetail(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 font-medium"
                                />
                            </div>

                            {data.address ? (
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2.5">
                                    <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                                    <div className="text-xs text-blue-950">
                                        <span className="font-bold block text-[11px] uppercase tracking-wider text-blue-700">
                                            Inyong Kompleto nga Adress (Your Official Address):
                                        </span>
                                        <span className="font-bold text-sm text-slate-900 block mt-0.5">
                                            {data.address}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200 font-medium">
                                    ⚠️ Please select your Barangay to complete your address.
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <textarea
                                id="applicant-address"
                                required
                                aria-required="true"
                                rows={3}
                                placeholder="Isulat ang imong kumpletong adress dinhi (e.g., Zone 4, Brgy. Poblacion, Balingasag, Misamis Oriental)"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all font-medium"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
