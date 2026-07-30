import type { FormData } from '../../Vendor/Letter-of-Intent/type';

export const formatName = (name: string) => {
    if (!name) return '';
    return name
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export const generateLoiBody = (data: FormData) => {
    if (!data.recipient || !data.address || !data.stallLocation) return '';

    const formattedLocation = formatName(data.stallLocation);
    const sectionInfo = data.section ? ` sa ${data.section} Section` : '';

    return `Ako si ${data.recipient}, nagpuyo sa ${data.address}, pormal nga nagatugyan sa kining sulat sa intensyon (Letter of Intent) alang sa pag-abang og stall sa ${formattedLocation}${sectionInfo}.\n\nKini nga aplikasyon nagsilbing pormal nga pamatuod sa akong intensyon nga mag-negosyo ug magtukod og panginabuhian sulod sa atong pampublikong merkado. Ako nagapasalig nga madasigong magatuman sa tanang balaod, regulasyon, ug mga ordenansa nga gipatuman sa LGU ug sa buhatan sa MEEDO.\n\nLaum ko ang inyong positibo nga pagtagad ug pag-aproba sa kining akong aplikasyon. Dako kaayo nga pasalamat.`;
};

export const handlePrintAction = async (
    data: FormData,
    loiGeneratedBody: string,
    setIsPrinting: (value: boolean) => void,
    format: 'pdf' | 'docx' = 'pdf',
) => {
    if (!data.recipient || !data.address || !data.stallLocation) {
        return;
    }

    setIsPrinting(true);

    try {
        const params = new URLSearchParams({
            recipient: data.recipient,
            address: data.address,
            subject: 'Application to Lease Market Stall',
            body: loiGeneratedBody,
            section: data.section,
            format: format,
        });

        // Open PDF or Word DOCX using public download endpoint
        window.open(
            `/loi-wizard/download?${params.toString()}`,
            '_blank',
        );

        setTimeout(() => setIsPrinting(false), 2000);
    } catch (error) {
        console.error('Failed to open document:', error);
        setIsPrinting(false);
    }
};

export const isFormInvalid = (data: FormData, isPrinting: boolean) => {
    const isPublicMarket =
        data.stallLocation === 'Balingasag Public Market' ||
        data.stallLocation === 'public_market';

    return (
        !data.recipient ||
        !data.address ||
        !data.stallLocation ||
        (isPublicMarket && !data.section) ||
        isPrinting
    );
};
