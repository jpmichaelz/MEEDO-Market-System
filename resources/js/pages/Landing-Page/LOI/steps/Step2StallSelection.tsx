import { Building2, Info } from 'lucide-react';
import type { LoiFormData } from '@/types/loi-types';
import { formatName, isMarketEstablishment } from '../LoiHandler';

interface Step2StallSelectionProps {
    data: LoiFormData;
    setData: (key: keyof LoiFormData, value: any) => void;
    establishments: Array<{ id: number; name: string }>;
    sections: Array<{ section_id: number; section_name: string }>;
    isPublicMarket: boolean;
}

export default function Step2StallSelection({
    data,
    setData,
    establishments,
    sections,
    isPublicMarket,
}: Step2StallSelectionProps) {
    return (
        <div className="space-y-4 max-w-xl mx-auto">
            {/* Step Header */}
            <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-blue-600 shrink-0" />
                    <span>Market & Section</span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                    Select where you plan to establish your market stall.
                </p>
            </div>

            <div className="space-y-4">
                {/* Establishment Field */}
                <div>
                    <label
                        htmlFor="market-establishment"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                    >
                        Market Location / Building{' '}
                        <span className="text-rose-500" aria-hidden="true">
                            *
                        </span>
                    </label>
                    <select
                        id="market-establishment"
                        required
                        aria-required="true"
                        value={data.stallLocation}
                        onChange={(e) => {
                            const newLocation = e.target.value;
                            const isNewPublicMarket = isMarketEstablishment(newLocation);
                            setData('stallLocation', newLocation);
                            // Clear section if not public market
                            if (!isNewPublicMarket) {
                                setData('section', '');
                            } else if (!data.section && sections.length > 0) {
                                setData('section', sections[0].section_name);
                            }
                        }}
                        className="w-full rounded-lg border border-slate-300 hover:border-slate-400 bg-white px-3.5 py-2.5 text-base sm:text-sm font-medium text-slate-900 focus:border-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600/20 transition-all min-h-[44px] shadow-2xs"
                    >
                        <option value="">-- Select market location --</option>
                        {establishments.map((est) => (
                            <option key={est.id} value={est.name}>
                                {formatName(est.name)}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Section Field */}
                {isPublicMarket && (
                    <div>
                        <label
                            htmlFor="market-section"
                            className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                        >
                            Market Section{' '}
                            <span className="text-rose-500" aria-hidden="true">
                                *
                            </span>
                        </label>
                        <select
                            id="market-section"
                            required
                            aria-required="true"
                            value={data.section}
                            onChange={(e) => setData('section', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 hover:border-slate-400 bg-white px-3.5 py-2.5 text-base sm:text-sm font-medium text-slate-900 focus:border-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600/20 transition-all min-h-[44px] shadow-2xs"
                        >
                            <option value="">-- Select market section --</option>
                            {sections.map((sec) => (
                                <option key={sec.section_id} value={sec.section_name}>
                                    {sec.section_name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Information Card */}
                <div className="rounded-lg border border-blue-200/80 bg-blue-50/70 p-3 sm:p-3.5 text-xs text-blue-900 flex items-start gap-2.5">
                    <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                        Selecting the correct market section helps the MEEDO Office process your application and assign the right stall faster.
                    </span>
                </div>
            </div>
        </div>
    );
}
