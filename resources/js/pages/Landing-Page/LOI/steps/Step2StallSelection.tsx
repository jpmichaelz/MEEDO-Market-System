import { Building2, Info } from 'lucide-react';
import type { FormData } from '../../../Vendor/Letter-of-Intent/type';
import { formatName } from '../LoiHandler';

interface Step2StallSelectionProps {
    data: FormData;
    setData: (key: keyof FormData, value: any) => void;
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
            <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-blue-600" />
                    Step 2: Choose Market Stall Location
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                    Select which public market building and section you wish to apply for.
                </p>
            </div>

            <div className="space-y-4">
                <div>
                    <label
                        htmlFor="market-establishment"
                        className="block text-xs font-bold text-slate-800 mb-1"
                    >
                        Select Market Building / Location{' '}
                        <span className="text-rose-500" aria-hidden="true">
                            *
                        </span>
                    </label>
                    <select
                        id="market-establishment"
                        required
                        aria-required="true"
                        value={data.stallLocation}
                        onChange={(e) => setData('stallLocation', e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600/20 transition-all"
                    >
                        <option value="">
                            -- Click here to select market location --
                        </option>
                        {establishments.map((est) => (
                            <option key={est.id} value={est.name}>
                                {formatName(est.name)}
                            </option>
                        ))}
                    </select>
                </div>

                {isPublicMarket && (
                    <div>
                        <label
                            htmlFor="market-section"
                            className="block text-xs font-bold text-slate-800 mb-1"
                        >
                            Select Market Section{' '}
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
                            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600/20 transition-all"
                        >
                            <option value="">
                                -- Click here to select market section --
                            </option>
                            {sections.map((sec) => (
                                <option key={sec.section_id} value={sec.section_name}>
                                    {sec.section_name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900 flex items-start gap-2.5">
                    <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                    <span className="leading-normal">
                        Choosing your exact market section helps the Market Office review your application faster.
                    </span>
                </div>
            </div>
        </div>
    );
}
