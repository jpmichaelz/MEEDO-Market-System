import { useForm, usePage } from '@inertiajs/react';
import { FileText, InfoIcon, Loader2, Printer } from 'lucide-react';
import { useState } from 'react';

interface PageProps {
    auth: {
        user: {
            first_name: string;
            last_name: string;
            vendor?: {
                address?: string;
            };
        };
    };
    [key: string]: unknown;
}

export default function DigitalFileGenerator() {
    const [isPrinting, setIsPrinting] = useState(false);
    const page = usePage<PageProps>();
    const auth = page.props.auth;

    const { data, setData } = useForm({
        recipient: `${auth?.user?.first_name || ''} ${auth?.user?.last_name || ''}`,
        address: auth?.user?.vendor?.address || '',
        stallLocation: '',
        section: '',
    });

    const LOIgeneratedBody = `Ako si ${data.recipient}, nagpuyo sa ${data.address}, nagpangayo og pormal nga pagtugot gikan sa inyong buhatan alang sa pag-abang og stall sa Balingasag Public Market. Gusto nako ipahibalo nga interesado ko sa pag-negosyo sulod sa ${data.stallLocation}, sa ${data.section} section sa palengke. Ako nagpasalig nga magtuman sa tanan nga regulasyon ug polisiya sa palengke. Dako akong pagpasalamat sa inyong panahon ug konsiderasyon.`;

    // Added the handlePrint function logic
    const handlePrint = () => {
        setIsPrinting(true);

        const params = new URLSearchParams({
            recipient: data.recipient || '',

            address: data.address || '',

            body: LOIgeneratedBody || '',
        });

        const url = `/vendor/letter-of-intent/download?${params.toString()}`;

        const iframe = document.createElement('iframe');

        iframe.style.display = 'none';

        iframe.src = url;

        iframe.onload = () => {
            iframe.contentWindow?.focus();

            iframe.contentWindow?.print();

            setIsPrinting(false);
        };

        document.body.appendChild(iframe);
    };

    return (
        <>
            {/* LEFT SIDE: DIGITAL GENERATOR */}
            <div className="flex flex-col space-y-6">
                <div className="bg-red-50/80 dark:bg-red-900/80 rounded-2xl shadow-sm border border-red-300/50 dark:border-red-700/50 overflow-hidden backdrop-blur-sm transition-colors duration-300 border-2">
                    <div className="bg-red-50 p-4 text-gray-900 border-b border-red-200">
                        <div className="flex items-center">
                            <div>
                                <h3 className="text-lg font-bold italic text-center">
                                    LOI Digital Generator
                                </h3>

                                <p className="text-gray-600 text-xs text-center">
                                    Generate and print your LOI instantly.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 space-y-4 relative overflow-hidden">
                        <FileText className="absolute right-8 top-1/2 -translate-y-1/2 w-48 h-48 text-red-300/25 -z-10" />
                        <div className="grid grid-cols-1 gap-5">
                            {/* Recipient Name */}

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
                                    Recipient Name
                                </label>

                                <input
                                    type="text"
                                    placeholder="e.g. Mayor Juan Dela Cruz"
                                    value={data.recipient}
                                    className="w-full mt-1 text-sm border border-slate-300 dark:border-gray-600 rounded-xl p-2.5 focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800 transition-all shadow-sm"
                                    onChange={(e) =>
                                        setData('recipient', e.target.value)
                                    }
                                />
                            </div>

                            {/* Address */}

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
                                    Address
                                </label>

                                <input
                                    type="text"
                                    placeholder="e.g. City Hall, Balingasag, Misamis Oriental"
                                    value={data.address}
                                    className="w-full mt-1 text-sm border border-slate-300 dark:border-gray-600 rounded-xl p-2.5 focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800 transition-all shadow-sm"
                                    onChange={(e) =>
                                        setData('address', e.target.value)
                                    }
                                />
                            </div>

                            {/* Stall Location */}

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
                                    Stall Location
                                </label>

                                <select
                                    className="w-full mt-1 text-sm border border-slate-300 dark:border-gray-600 rounded-xl p-2.5 focus:ring-1 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800 transition-all shadow-sm"
                                    value={data.stallLocation}
                                    onChange={(e) =>
                                        setData('stallLocation', e.target.value)
                                    }
                                >
                                    <option value="">
                                        -- Select Location --
                                    </option>

                                    <option value="Balingasag Public Market">
                                        Balingasag Public Market
                                    </option>

                                    <option value="Bus Terminal">
                                        Bus Terminal
                                    </option>

                                    <option value="Public Gymnasium">
                                        Public Gymnasium
                                    </option>
                                </select>
                            </div>

                            {/* Section - Only show for Public Market */}

                            {data.stallLocation ===
                                'Balingasag Public Market' && (
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
                                        Section
                                    </label>

                                    <select
                                        className="w-full mt-1 text-sm border border-slate-300 dark:border-gray-600 rounded-xl p-2.5 focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800 transition-all shadow-sm"
                                        value={data.section}
                                        onChange={(e) =>
                                            setData('section', e.target.value)
                                        }
                                    >
                                        <option value="">
                                            -- Select Section --
                                        </option>

                                        <option value="Vegetables">
                                            Vegetables
                                        </option>

                                        <option value="Meat Shops">
                                            Meat Shops
                                        </option>

                                        <option value="Snacks">Snacks</option>

                                        <option value="Drinks">Drinks</option>
                                    </select>
                                </div>
                            )}
                        </div>

                        {/* Generate & Print Button */}

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={handlePrint}
                                disabled={
                                    !data.recipient ||
                                    !data.address ||
                                    !data.stallLocation ||
                                    (data.stallLocation ===
                                        'Balingasag Public Market' &&
                                        !data.section) ||
                                    isPrinting
                                }
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold border-1 border-red-300 transition-all shadow-lg group ${
                                    !data.recipient ||
                                    !data.address ||
                                    !data.stallLocation ||
                                    (data.stallLocation ===
                                        'Balingasag Public Market' &&
                                        !data.section) ||
                                    isPrinting
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                                        : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98] shadow-indigo-100'
                                }`}
                            >
                                {isPrinting ? (
                                    <Loader2
                                        size={18}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Printer
                                        size={18}
                                        className="group-hover:rotate-6 transition-transform"
                                    />
                                )}

                                {isPrinting
                                    ? 'Preparing PDF...'
                                    : 'Generate & Print PDF'}
                            </button>
                        </div>

                        <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400 italic bg-slate-100/50 dark:bg-gray-800/50 p-2 rounded-lg border border-slate-200 dark:border-gray-700/30 transition-colors duration-300">
                            <span className="flex items-center gap-1">
                                <InfoIcon size={14} /> Directly opens the print
                                dialog window.
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
