import { CheckCircle2, User } from 'lucide-react';
import type { LocationItem } from '@/data/locations';
import type { LoiFormData } from '@/types/loi-types';

interface Step1UserDetailsProps {
    data: LoiFormData;
    setData: (key: keyof LoiFormData, value: any) => void;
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
            {/* Step Header */}
            <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-600 shrink-0" />
                    <span>Personal Details</span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                    Enter your complete name and address for your application letter.
                </p>
            </div>

            <div className="space-y-4">
                {/* Full Name Field */}
                <div>
                    <label
                        htmlFor="applicant-name"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                    >
                        Full Name{' '}
                        <span className="text-rose-500" aria-hidden="true">
                            *
                        </span>
                    </label>
                    <input
                        id="applicant-name"
                        type="text"
                        required
                        aria-required="true"
                        placeholder="e.g., Juan Dela Cruz"
                        value={data.recipient}
                        onChange={(e) => setData('recipient', e.target.value)}
                        className="w-full rounded-lg border border-slate-300 hover:border-slate-400 bg-slate-50/50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600/20 transition-all font-medium min-h-[44px]"
                    />
                </div>

                {/* Address Section */}
                <div className="space-y-2.5 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-1 border-b border-slate-100">
                        <label className="block text-xs sm:text-sm font-semibold text-slate-900">
                            Home Address{' '}
                            <span className="text-rose-500" aria-hidden="true">
                                *
                            </span>
                        </label>
                        <button
                            type="button"
                            onClick={() => setUsePsgc(!usePsgc)}
                            className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors py-1 cursor-pointer"
                        >
                            {usePsgc
                                ? '✍️ Type address manually'
                                : '📍 Select from Municipality list'}
                        </button>
                    </div>

                    {usePsgc ? (
                        <div className="space-y-3.5 bg-slate-50/90 p-3.5 sm:p-4 rounded-xl border border-slate-200">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* City / Municipality */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-medium text-slate-700">
                                        Municipality / City{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        value={selectedCity}
                                        onChange={(e) => {
                                            setSelectedCity(e.target.value);
                                            setSelectedBarangay('');
                                        }}
                                        disabled={isLoadingLocations || !cities.length}
                                        className="w-full rounded-lg border border-slate-300 hover:border-slate-400 bg-white px-3 py-2.5 text-base sm:text-sm text-slate-900 font-medium shadow-2xs focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 disabled:opacity-50 min-h-[44px] transition-colors"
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
                                    <label className="block text-xs font-medium text-slate-700">
                                        Barangay <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        value={selectedBarangay}
                                        onChange={(e) => setSelectedBarangay(e.target.value)}
                                        disabled={isLoadingLocations || !barangays.length}
                                        className="w-full rounded-lg border border-slate-300 hover:border-slate-400 bg-white px-3 py-2.5 text-base sm:text-sm text-slate-900 font-medium shadow-2xs focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 disabled:opacity-50 min-h-[44px] transition-colors"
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

                            {/* Street / Zone Details (Optional) */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="block text-xs font-medium text-slate-700">
                                        Zone / Purok / Street
                                    </label>
                                    <span className="text-[10px] sm:text-xs text-slate-400">
                                        Optional
                                    </span>
                                </div>
                                <input
                                    type="text"
                                    placeholder="e.g., Zone 4, Purok 2"
                                    value={streetDetail}
                                    onChange={(e) => setStreetDetail(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 hover:border-slate-400 bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 font-medium min-h-[44px] transition-colors"
                                />
                            </div>

                            {/* Address Summary Preview */}
                            {data.address ? (
                                <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg flex items-start gap-2.5">
                                    <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                                    <div className="min-w-0 flex-1 text-xs">
                                        <span className="font-semibold text-blue-800 block text-[11px] uppercase tracking-wider">
                                            Formatted Official Address:
                                        </span>
                                        <p className="font-semibold text-slate-900 text-xs sm:text-sm mt-0.5 break-words">
                                            {data.address}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 font-medium">
                                    Please select your Barangay to complete your address.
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
                                placeholder="e.g., Zone 4, Brgy. Poblacion, Balingasag, Misamis Oriental"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 hover:border-slate-400 bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all font-medium"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
