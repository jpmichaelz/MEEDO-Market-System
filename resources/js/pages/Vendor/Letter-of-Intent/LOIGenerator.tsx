import { useForm } from '@inertiajs/react';

export default function LetterGenerator() {
    // 1. Defined the form state
    const { data, setData } = useForm({
        recipient: '',
        address: '',
        subject: '',
        body: '',
    });

    const downloadPdf = (e: React.FormEvent) => {
        e.preventDefault();

        // 2. Use your defined route name from web.php
        // We cast 'data' to any to avoid URLSearchParams index signature errors
        const queryParams = new URLSearchParams(data as any).toString();

        // 3. Point to the specific vendor download route
        window.open(
            `/vendor/letter-of-intent/download?${queryParams}`,
            '_blank',
        );
    };

    return (
        <div className="max-w-2xl mx-auto p-8 bg-white shadow-lg rounded-xl mt-10">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">
                Digital Letter Creator
            </h1>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-semibold text-gray-700">
                        Recipient Name
                    </label>
                    <input
                        type="text"
                        className="w-full border p-2 rounded mt-1"
                        value={data.recipient}
                        onChange={(e) => setData('recipient', e.target.value)}
                        placeholder="e.g. Juan Dela Cruz"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700">
                        Recipient Address
                    </label>
                    <input
                        type="text"
                        className="w-full border p-2 rounded mt-1"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        placeholder="e.g. Makati City, Philippines"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700">
                        Subject / Purpose
                    </label>
                    <input
                        type="text"
                        className="w-full border p-2 rounded mt-1"
                        value={data.subject}
                        onChange={(e) => setData('subject', e.target.value)}
                        placeholder="e.g. Job Application / Business Partnership"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700">
                        Letter Content
                    </label>
                    <textarea
                        className="w-full border p-2 rounded mt-1 h-48"
                        value={data.body}
                        onChange={(e) => setData('body', e.target.value)}
                        placeholder="Type the details of your intent here..."
                    ></textarea>
                </div>

                <button
                    onClick={downloadPdf}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg shadow transition"
                >
                    Generate, Download & Print
                </button>
            </div>
        </div>
    );
}
