import { useForm, usePage } from '@inertiajs/react';
import { FileText, InfoIcon, Loader2, Printer } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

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

    // Memoized generated body to prevent recalculation
    const loiGeneratedBody = useMemo(() => {
        if (!data.recipient || !data.address || !data.stallLocation) return '';

        return `Ako si ${data.recipient}, nagpuyo sa ${data.address}, nagpangayo og pormal nga pagtugot gikan sa inyong buhatan alang sa pag-abang og stall sa Balingasag Public Market. Gusto nako ipahibalo nga interesado ko sa pag-negosyo sulod sa ${data.stallLocation}, sa ${data.section} section sa palengke. Ako nagpasalig nga magtuman sa tanan nga regulasyon ug polisiya sa palengke. Dako akong pagpasalamat sa inyong panahon ug konsiderasyon.`;
    }, [data.recipient, data.address, data.stallLocation, data.section]);

    // Simplified print handler to prevent double opening
    const handlePrint = useCallback(async () => {
        if (!data.recipient || !data.address || !data.stallLocation) {
            return;
        }

        setIsPrinting(true);

        try {
            const params = new URLSearchParams({
                recipient: data.recipient,
                address: data.address,
                body: loiGeneratedBody,
            });

            // Simply open the PDF in a new tab - let browser handle print dialog
            window.open(
                `/vendor/letter-of-intent/download?${params.toString()}`,
                '_blank',
            );

            // Reset printing state after a short delay
            setTimeout(() => setIsPrinting(false), 2000);
        } catch (error) {
            console.error('Failed to open PDF:', error);
            setIsPrinting(false);
        }
    }, [data.recipient, data.address, data.stallLocation, loiGeneratedBody]);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="rounded-t-2xl border-b border-gray-200 bg-gradient-to-r from-rose-100 via-red-50 to-rose-100 px-6 py-5">
                <div className="flex items-center justify-between">
                    {/* Left Content */}
                    <div className="flex items-center gap-4">
                        {/* Icon */}
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-200/60 shadow-sm">
                            <FileText size={20} className="text-rose-600" />
                        </div>

                        {/* Text */}
                        <div>
                            <h3 className="text-lg font-semibold tracking-tight text-gray-800">
                                LOI Digital Generator
                            </h3>

                            <p className="mt-0.5 text-sm text-gray-500">
                                Generate and print your LOI instantly.
                            </p>
                        </div>
                    </div>

                    {/* Soft Badge */}
                    <div className="hidden sm:flex items-center rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-rose-600 border border-rose-100 shadow-sm backdrop-blur-sm">
                        Easy & Fast
                    </div>
                </div>
            </div>

            <div className="p-6">
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                            Recipient Name
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Mayor Juan Dela Cruz"
                            value={data.recipient}
                            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800"
                            onChange={(e) =>
                                setData('recipient', e.target.value)
                            }
                        />
                    </div>

                    <div>
                        <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                            Address
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. City Hall, Balingasag, Misamis Oriental"
                            value={data.address}
                            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800"
                            onChange={(e) => setData('address', e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                            Stall Location
                        </label>
                        <select
                            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800"
                            value={data.stallLocation}
                            onChange={(e) =>
                                setData('stallLocation', e.target.value)
                            }
                        >
                            <option value="">-- Select Location --</option>
                            <option value="Balingasag Public Market">
                                Balingasag Public Market
                            </option>
                            <option value="Bus Terminal">Bus Terminal</option>
                            <option value="Public Gymnasium">
                                Public Gymnasium
                            </option>
                        </select>
                    </div>

                    {data.stallLocation === 'Balingasag Public Market' && (
                        <div>
                            <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                                Section
                            </label>
                            <select
                                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800"
                                value={data.section}
                                onChange={(e) =>
                                    setData('section', e.target.value)
                                }
                            >
                                <option value="">-- Select Section --</option>
                                <option value="Vegetables">Vegetables</option>
                                <option value="Meat Shops">Meat Shops</option>
                                <option value="Snacks">Snacks</option>
                                <option value="Drinks">Drinks</option>
                            </select>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={handlePrint}
                    disabled={
                        !data.recipient ||
                        !data.address ||
                        !data.stallLocation ||
                        (data.stallLocation === 'Balingasag Public Market' &&
                            !data.section) ||
                        isPrinting
                    }
                    className={`w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 mt-6 ${
                        !data.recipient ||
                        !data.address ||
                        !data.stallLocation ||
                        (data.stallLocation === 'Balingasag Public Market' &&
                            !data.section) ||
                        isPrinting
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                >
                    {isPrinting ? (
                        <>
                            <Loader2 size={16} className="animate-spin" />
                            Preparing PDF...
                        </>
                    ) : (
                        <>
                            <Printer size={16} />
                            Generate & Print PDF
                        </>
                    )}
                </button>

                <div className="text-xs text-gray-500 text-center mt-3">
                    <span className="flex items-center justify-center gap-1">
                        <InfoIcon size={12} /> Directly opens the print dialog
                    </span>
                </div>
            </div>
        </div>
    );
}
